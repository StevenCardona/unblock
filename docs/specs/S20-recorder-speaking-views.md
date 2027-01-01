# S20 — Recorder and speaking views

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M3 — Exercises and placement ([roadmap](../context/project/roadmap.md)) |
| Areas | web |
| Branch | `spec/s20-recorder-speaking-views` |
| Depends on | S19, S12, S05 (format decision) |
| Product (KB) | KB 05 §2 (spoken types), §5 (audio); KB 13 §2 (voice consent); KB 04 §3.2 (mic check); KB 12 §5 |
| Read first | [`ai/speech.md`](../context/ai/speech.md) §2, [`frontend/player.md`](../context/frontend/player.md) |

## Goal

The player can record speech on Chrome, Edge, Firefox and Safari (iPhone included): microphone permission and check, a recorder with level meter and countdown, direct upload to storage, and the spoken views. The learner can say "No puedo hablar ahora" and continue without being penalised.

## Scope

**In:**

- `modules/player` recorder: `useRecorder` (MediaRecorder with the S05 format order, max duration, level meter), `MicCheck`, `RecordButton`, `PrepCountdown`, upload with retry (presigned PUT), `VoiceConsentDialog` (first spoken exercise).
- Views: `READ_ALOUD`, `LISTEN_ANSWER`, `SCREEN_QUESTION_SPOKEN`, and `PHRASE_REVIEW` spoken format (shared with S25).
- "No puedo hablar ahora": skips the spoken item in the current session per the rule below.
- Permission states: prompt, denied (help per browser), no device.
- `modules/entitlements` (moved from S12, D-86): `useEntitlements`, `useFeature`, `FeatureGate`, `LockedFeatureCard`, `handleAccessError`, prefetch where it is used, copy es/en per locked reason ([`feature-access.md`](../context/frontend/feature-access.md) §2). First use: `speaking_minutes` reached.

**Out (and where it goes):**

- Placement mic step UI → S21 (uses `MicCheck`) · audio transcoding (if S05 decided it) is server side, S17.

## Product rules

- Spoken types: prep and answer times, one retry (KB 05 §2); +10 s prep in the first 7 days if `speaking_feeling` is 😰/🥶 (KB 07 §2) — read from the attempt timers sent by the API.
- Audio: formats, max duration type + 5 s, ≤ 2 MB, direct upload (KB 05 §5).
- Voice consent before the first spoken exercise (KB 13 §2).

## Design

### Web

No new routes. Endpoints used: `POST /api/media/uploads`, `POST /api/me/consents/voice`, `POST /api/attempts/:attemptId/submit` (S17).

## Decisions

- Recording runs in the page (no worker); the blob never stays in IndexedDB beyond the upload retry.

## Tasks

1. [ ] `useRecorder` with format detection, max duration and level meter; unit tests with a mocked MediaRecorder.
2. [ ] Consent dialog, permission states, mic check.
3. [ ] Upload with retry and progress; submit with the media key.
4. [ ] Spoken views + "No puedo hablar ahora".
5. [ ] Real-device check: Chrome Android, Safari iPhone (installed PWA and browser), desktop Chrome/Firefox/Safari.
6. [ ] `modules/entitlements` with component tests for each locked reason.
7. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — Recording, upload and grading work on the 5 browser/device combos listed · *verify:* manual matrix in close-out.
- [ ] AC2 — Recording stops at the max duration · *verify:* test + manual.
- [ ] AC3 — Denied permission shows help and lets the learner use "No puedo hablar ahora" · *verify:* manual.
- [ ] AC4 — The first spoken exercise asks for voice consent once · *verify:* manual.
- [ ] AC5 — Recorder is operable by keyboard and announces state changes to screen readers · *verify:* manual.
- [ ] AC6 — `FeatureGate` renders its children or the right locked state for `plan` and `quota`, and a refusal of the API (`entitlement.*`) shows the same state · *verify:* component tests.

## Docs to update

- [ ] `ai/speech.md` (browser matrix) · `frontend/player.md` · CHANGELOG.

## Open questions

- "No puedo hablar ahora": KB 16 names it, but how many skips per day and does the plan move the spoken items to later? `[por confirmar]` (proposal: skipped items are replaced by a non-spoken item of the same skill split where possible; no limit in the MVP).

## Follow-ups

## Close-out
