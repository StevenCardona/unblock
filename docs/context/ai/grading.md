# AI — grading

How an answer becomes scores, feedback and errors. Product rules: KB 05 §3, KB 14 §4, KB 04 §4 (mastery), KB 07 §3 (error bank).

---

## 1. Two paths

| Path | Types | Where | Timing |
| --- | --- | --- | --- |
| **Automatic** | Choice, true/false, word order, dictation distance | Pure rules in `modules/exercises/rules/` | Inside the submit request (fast, no AI) |
| **AI** | Open written answers, spoken answers, read aloud | `GradeAttemptUseCase` via the `exercise.grade` job | Asynchronous (`202`, the player polls) |

## 2. Automatic rules

| Rule | Behaviour |
| --- | --- |
| `score-choice` | Correct → 100, wrong → 0 |
| `score-word-order` | Exact order → 100; otherwise 0 (A1–A2 items are short) `[S16 confirms partial credit or not — KB silent → ask]` |
| `calculate-dictation-score` | Word-level edit distance against the original; case and punctuation weigh little (KB 05 §2); score = 100 × (1 − weighted distance / words), clamped 0–100 |

Dictation errors are then classified by AI (classification-only prompt) for the error bank, without changing the score.

## 3. AI grading pipeline (`exercise.grade` job → `GradeAttemptUseCase`)

1. Load the attempt and its exercise; skip if already graded (idempotent).
2. Spoken: check audio (size, magic bytes); run `speech.transcribe` and `speech.pronounce` in parallel.
3. `answer.evaluate` on the text or transcript with the template's rubric and the sublevel descriptors.
4. A pure rule combines criteria into scores per skill with the template weights (KB 14 §4), **rounds AI scores to multiples of 5** and clamps 0–100.
5. In one transaction: save scores, feedback, corrected version and prompt version; classify errors into the error bank (plan module use case); update mastery (progress module use case); consume `speaking_minutes`.
6. Failure after retries and fallback → attempt `failed`; learner sees "No pudimos calificar esta respuesta. No afecta tu progreso." (no mastery change).

## 4. Combining scores

Spoken answer example (KB 14 §4): content answered 30% (AI) · grammar and vocabulary 30% (AI) · fluency 20% (pronunciation service) · pronunciation 20% (pronunciation service). Writing: task 30 · grammar 25 · vocabulary 20 · coherence 15 · register 10. Each criterion maps to a skill through the template's skill split (e.g. `LISTEN_ANSWER`: "answers what was asked" → L, the rest → S).

Calibration by sublevel: the same mistakes score higher at A2 than at B2, because the prompt includes the sublevel descriptors (KB 14 §4).

## 5. Feedback assembly

From the evaluation output, the use case builds the KB 05 §3 feedback: score and split by skill · one line of what went well · **max 3 corrections** ranked by importance for the sublevel (said → correct → short explanation in the UI language) · full corrected version · pronunciation marks per word. Concept links come from the error categories (S30).

## 6. Errors and the error bank

`answer.evaluate` returns errors with category keys from the `error_categories` catalog (KB 07 §3). Unknown keys are dropped and logged (the model cannot invent categories). Each error goes to the error bank through the plan module's use case, which decides its state and SRS scheduling.

## 7. What never counts

- Attempts with serious integrity alerts do not count for mastery (KB 05 §4).
- Sessions marked "No puedo hablar ahora" do not count for Speaking mastery.
- Retries of production exercises do not change the stage score (they give 5 XP, KB 05 §3).
- Failed grading never changes progress.
