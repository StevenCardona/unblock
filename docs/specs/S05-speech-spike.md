# S05 — Speech spike

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M0 — Foundation ([roadmap](../context/project/roadmap.md)) |
| Areas | ai · db · api |
| Branch | `spec/s05-speech-spike` |
| Depends on | S04 |
| Product (KB) | KB 14 §2, §4; KB 05 §2, §5; KB 13 §3–§4 |
| Read first | [`ai/speech.md`](../context/ai/speech.md), [`ai/evaluation.md`](../context/ai/evaluation.md), [`backend/integrations.md`](../context/backend/integrations.md) §1 |

> Postponed on 2026-12-31 (D-76); done before S16. What it waits for: [`pending.md`](../context/project/pending.md).

## Goal

The speech operations work through the gateway — transcribe, assess pronunciation, synthesize — and are measured with real recordings from Chrome and Safari. We know the formats each provider accepts, the latency, the real free limits and the quality, and the initial providers per capability are decided (closes P-4).

## Scope

**In:**

- Groq adapter: `transcribe`. Azure Speech adapter: `assessPronunciation` (scripted + unscripted if supported), `synthesize`.
- Capabilities `speech.transcribe`, `speech.pronounce`, `speech.synthesize` (schemas, routes, fake outputs).
- R2 dev bucket wiring: `infrastructure/storage/object-storage.ts` (presign PUT/GET, head, read first bytes, delete).
- `tts_cache` table + `synthesizeCached` (hash → R2 `tts/{hash}.mp3`).
- A small set of team recordings (consented, no learners): read-aloud sentences and spoken answers in WebM/Opus (Chrome) and MP4/AAC (Safari), clean and noisy.
- Decision on Safari audio for pronunciation (direct, or transcode in the worker with ffmpeg).

**Out (and where it goes):**

- Upload endpoints and the grading job → S17 · recorder UI → S20.

## Product rules

- Pronunciation needs the audio, not the transcript (KB 14 §2).
- Recording formats: Opus/WebM (Chrome, Edge, Firefox), AAC/MP4 (Safari); max duration = type + 5 s; max 2 MB (KB 05 §5).
- TTS cached by text + voice; accents rotate by level (KB 14 §3.8, §6).
- Providers must not train on sent data, or the option is off; checked per provider (KB 13 §4).

## Design

### Data

| Table | Columns |
| --- | --- |
| `tts_cache` | hash (PK), text, voice, provider, audio_key, created_at |

Settings: pronunciation word thresholds (red/yellow), `media.max_audio_bytes`, `media.extra_seconds`.

### AI

| Capability | Initial route | Measure |
| --- | --- | --- |
| `speech.transcribe` | Groq Whisper | WER on team recordings, formats accepted, latency p50/p95 for 10–60 s, free limits |
| `speech.pronounce` | Azure Pronunciation Assessment | Scores vs a human listener on 20+ recordings, scripted/unscripted, formats, latency, free hours |
| `speech.synthesize` | Azure neural TTS | Voices per accent (US, UK, IN, LatAm…), MP3 quality, latency, free characters |

## Decisions

- Safari MP4 handling for pronunciation: recorded here as a decision row with evidence.
- Voice list per accent stored in the `speech.synthesize` route params.

## Tasks

1. [ ] Check, with the date, free limits, prices and data-use terms of Groq STT and Azure Speech (pronunciation + TTS); R2 dev bucket created by the user.
2. [ ] Object storage infrastructure + fake in-memory storage for tests.
3. [ ] Groq `transcribe` and Azure `assessPronunciation` / `synthesize` adapters with recorded-response tests.
4. [ ] Capabilities + routes + fake outputs; `tts_cache` + `synthesizeCached`.
5. [ ] Record the team set (Chrome + Safari, quiet + noisy) and store it in the dev bucket (keys in a JSON index in the repo, audio not in git).
6. [ ] Spike script: run each capability over the set; compute WER, score agreement, latency, cost.
7. [ ] Decide Safari handling (test direct upload; if refused, prototype ffmpeg transcoding in the worker and measure).
8. [ ] Close-out with results; user confirms initial providers for all capabilities (P-4 closed in KB).

## Acceptance criteria

- [ ] AC1 — `ai.run('speech.transcribe', …)` returns text with timestamps for a Chrome and a Safari recording · *verify:* spike output.
- [ ] AC2 — `speech.pronounce` returns accuracy, fluency, completeness and per-word scores for a scripted sentence · *verify:* spike output.
- [ ] AC3 — `speech.synthesize` twice with the same text and voice creates one R2 object and one `tts_cache` row · *verify:* test + bucket listing.
- [ ] AC4 — Measured latency, quality, dated limits and prices per capability are in the close-out and KB 14 · *verify:* docs diff.
- [ ] AC5 — Safari audio path decided and recorded (decision row) · *verify:* decisions.md.
- [ ] AC6 — Fake adapter covers the three speech operations so CI needs no keys · *verify:* tests pass offline.
- [ ] AC7 — P-4 marked closed in the KB README with the chosen providers · *verify:* KB diff.

## Docs to update

- [ ] KB 14 §2 (providers, dated limits) · KB README P-4 · `ai/speech.md` §5–§6 · `data-model.md` · `decisions.md` · CHANGELOG.

## Open questions

- Who records the team audio set (voices, accents, consent)?
- Azure region (latency vs the Neon region) — chosen with the user.

## Follow-ups

## Close-out
