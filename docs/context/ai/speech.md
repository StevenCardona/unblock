# AI — speech: listening, speaking and pronunciation

How audio works end to end: generating what the learner hears, recording what the learner says, transcribing it and scoring its pronunciation. Product rules: KB 05 §2 and §5, KB 14 §2–§4, KB 13 §3. Values marked `[S05]` are measured and dated by the speech spike.

---

## 1. Overview

```text
LISTENING   exercise.generate (script + accent) ─► speech.synthesize ─► tts_cache ─► R2 tts/{hash}.mp3 ─► <audio> (replay limits)
SPEAKING    browser MediaRecorder ─► presigned PUT ─► R2 audio/{userId}/{attemptId} ─► confirm ─► exercise.grade job
              ├─ speech.transcribe   (audio → text + timestamps + confidence)
              ├─ speech.pronounce    (audio + reference text → accuracy, fluency, completeness, per word/phoneme)
              └─ answer.evaluate     (transcript + task + rubric → content, grammar, vocabulary, feedback)
```

Voice is used only inside exercises and the glossary 🔊; guides and the rest of the app are text (D-19).

## 2. Listening (text → speech)

| Topic | Rule |
| --- | --- |
| Source text | Audio scripts come from `exercise.generate` (dialogues, questions, sentences), glossary terms and concept examples |
| Voices and accents | Neural voices; accent declared by the script; rotation by level: US, UK, Indian, Latin American and others, more variety from B1 (KB 14 §3.8). The voice list per accent lives in the `speech.synthesize` route params |
| Format | MP3 (wide browser support, small); bitrate and sample rate in route params `[S05]` |
| Cache | `hash(text, voice, provider, params)` → `tts_cache` row → `tts/{hash}.mp3` in R2; generated once, reused by everyone (glossary, concepts, pool exercises) |
| Pre-generation | Exercise audio is synthesised when the exercise is generated (nightly plan, pool); glossary/concepts on publish (`tts.warm-cache`) — never while the learner waits, except a pool miss |
| Delivery | Presigned GET (5 min) or a cached public-safe URL for catalog audio `[S31]`; the player enforces replay limits per type (LISTEN_CHOICE 2, DICTATION 3…) and the API validates the count |
| Transcript | Hidden until the learner answers in listening exercises (it is what is evaluated); shown everywhere else (KB 16 §6) |

## 3. Speaking (recording → text)

**Recording in the browser** (`shared/audio/useRecorder.ts`):

| Topic | Rule |
| --- | --- |
| API | `MediaRecorder` with `getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } })` |
| Format | First supported of `audio/webm;codecs=opus` (Chrome, Edge, Firefox) → `audio/mp4` (Safari, AAC). The backend accepts both (KB 05 §5) |
| Limits | Duration = type's answer time + 5 s; size ≤ 2 MB; the recorder stops itself at the limit |
| UX | Preparation countdown, big button, live level wave, timer, "Volver a grabar" once in practice (KB 16 §5) |
| Mic check | Before the first spoken exercise of each session: permission, input level meter, optional 3 s sample playback. Failure → guide to enable it + **"No puedo hablar ahora"** |
| "No puedo hablar ahora" | The API swaps the session's spoken exercises for written/listening equivalents; that session does not count for Speaking mastery (KB 05 §5) |

**Upload and validation** ([`../backend/integrations.md`](../backend/integrations.md) §1): presigned PUT with exact content type and max size → client confirms → API checks size and magic bytes (WebM/Ogg/MP4) → `exercise.grade` job. Audio never passes through the API body.

**Transcription (`speech.transcribe`)**: input audio (WebM/Opus or MP4/AAC as recorded), language `en`; output text, word or segment timestamps and a confidence. Prompting the STT with the expected domain words (from the exercise) is allowed when the provider supports it `[S05]`. Low confidence or empty transcript → the attempt is graded with a "no audible answer" result, not an AI failure.

## 4. Pronunciation (`speech.pronounce`)

Why a separate service: an LLM sees only the transcript, and a bad pronunciation is sometimes transcribed "right"; phoneme-level scoring needs the audio (KB 14 §2).

| Mode | Used by | Reference text |
| --- | --- | --- |
| **Scripted** | `READ_ALOUD` (and `SHADOWING` in phase 2) | The text on screen: accuracy, fluency, completeness, per word and phoneme; omissions/insertions marked |
| **Unscripted** | `LISTEN_ANSWER`, `SCREEN_QUESTION_SPOKEN` | The transcript from `speech.transcribe` used as reference (fluency and pronunciation only; content is graded by `answer.evaluate`) `[S05 confirms the provider's unscripted support]` |

Output used by grading: `accuracy`, `fluency`, `completeness` (scripted), optional `prosody`, words with score and error type, phonemes below threshold. The feedback highlights words in red/yellow with 🔊 for the correct form (TTS of the word, cached).

Thresholds (red/yellow per word) are settings, seeded with the values S05 proposes from real recordings.

## 5. Providers and options

Checked and dated in S05 (free tiers change often, D-11). Initial choices from KB 14 §2:

| Operation | Initial (free) | What to verify in S05 | Future (paid) options |
| --- | --- | --- | --- |
| Transcribe | **Groq Whisper** (whisper-large-v3 / turbo) | Accepted formats (WebM/Opus and MP4/AAC directly), latency p50/p95 for 10–60 s clips, free limits per minute/day, word timestamps, data-use terms | Deepgram, AssemblyAI, OpenAI transcription |
| Pronunciation | **Azure Speech Pronunciation Assessment** (F0) | Monthly free hours, en-US and en-GB support, scripted + unscripted modes, accepted input (Azure expects WAV/PCM or Ogg-Opus: Safari MP4 may need transcoding in the worker with ffmpeg — decide and record), max audio length per request, latency | Azure paid tier, SpeechSuper, Speechace |
| Synthesize | **Azure Speech neural TTS** | Monthly free characters, voices per accent, MP3 output, SSML for rate/pauses, latency | Azure paid, ElevenLabs |

**Rejected:** the browser Web Speech API (inconsistent across browsers, no recognition in Firefox, audio sent to the browser vendor without our control, no pronunciation scores) and LLM-only pronunciation grading (no phoneme evidence).

## 6. Configuration per implementation

| Setting | Where | Example |
| --- | --- | --- |
| Provider, model, timeout, price | `ai_routes.params` per capability | `{ "model": "whisper-large-v3-turbo", "timeoutMs": 20000 }` |
| Voices per accent, audio format | `speech.synthesize` route params | `{ "voices": { "us": [...], "uk": [...], "in": [...] }, "format": "mp3" }` |
| Answer time, replays, prep time per type | Exercise templates (KB 05 §2, editable in the admin) | `LISTEN_ANSWER`: 20 s prep + 45 s (60 s from B2) |
| Max audio bytes, extra seconds | `app_settings` | `media.max_audio_bytes = 2097152`, `media.extra_seconds = 5` |
| Daily graded audio minutes | `app_settings` (technical limit) + entitlement `speaking_minutes` | 60 min/day (KB 14 §6) |
| Word thresholds red/yellow | `app_settings` | from S05 |
| Practice audio retention | `app_settings` | 90 days (KB 13 §3) |

## 7. Privacy

Voice is sensitive data: private bucket, random keys, short presigned URLs, support needs a logged reason to listen (KB 11 §1), practice audio deleted after 90 days while transcripts stay, placement audio kept (D-23). Sending audio to a provider is covered by the terms; using it to improve models is explicit opt-in (D-18). Providers' data-use terms are checked in S05.
