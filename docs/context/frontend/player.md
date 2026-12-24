# Frontend — the exercise player

The player plays any stage, review session or placement section as a list of exercises, in focus mode. It is the most complex part of the web, so it has its own rules. Product rules: KB 05, KB 16 §5. AI side of each type: [`../ai/exercise-types.md`](../ai/exercise-types.md).

---

## 1. Structure

```text
modules/player/
  README.md                          the flow below, for new readers
  screens/  StagePlayerScreen.tsx · ReviewPlayerScreen.tsx   (placement uses PlacementScreen in modules/placement)
  components/  PlayerFrame/ (progress bar, exit X with confirmation, timer) · ExerciseFeedback/ · StageResults/
  exercise-views/
    exerciseViewRegistry.ts          Record<ExerciseType, ComponentType<ExerciseViewProps>>
    ExerciseViewProps.ts             exercise content in; onAnswer / onTimeout out
    ListenChoice/ListenChoiceView.tsx
    ListenExplain/ListenExplainView.tsx
    ListenAnswer/ListenAnswerView.tsx
    ScreenQuestionSpoken/ScreenQuestionSpokenView.tsx
    ReadAloud/ReadAloudView.tsx
    Dictation/DictationView.tsx
    ReadingComprehension/ReadingComprehensionView.tsx
    WriteTask/WriteTaskView.tsx
    SentenceBuild/SentenceBuildView.tsx
    PhraseReview/PhraseReviewView.tsx
  hooks/  usePlayerSession.ts · useSubmitAttempt.ts · useGradingStatus.ts · useIntegritySignals.ts · usePlayerShortcuts.ts
  stores/  playerStore.ts (current index, timers, local answer buffer)
```

Adding a type (phase 2 `SHADOWING`) = one folder + one registry line. The `ExerciseType` union comes from `packages/contracts`, so the registry fails to compile if a type has no view.

## 2. Flow

1. The page prefetches the session (stage session, review session or placement section) and renders the screen.
2. The player shows the context card, then each exercise through its view.
3. A view collects the answer only. Timers, recorder, audio limits and integrity signals come from the player and `shared/audio`, never from the view.
4. On answer or timeout: automatic types get the result in the submit response; open/spoken types return `202` and the player polls grading status, showing a waiting state that never blocks more than needed.
5. Feedback (KB 05 §3): score and split by skill, what went well, up to 3 corrections, corrected version, pronunciation marks, actions (save ⭐, see concept, retry once for production types, 👍/👎).
6. Progress is saved per exercise by the API; closing and reopening resumes at the next exercise.
7. At the end: stage results (stars, XP, mastery changes) and celebrations queued in `celebrationStore`.

## 3. Rules from the KB

- Focus mode: no navigation; progress bar and exit "X" with confirmation ("Si sales, el paso se guarda hasta aquí").
- Visible timer when the type has one; warning at 10 s; on timeout, whatever is there is sent.
- Keyboard: Enter continue, Space play audio, numbers choose options.
- Recorder: big button, live wave, preparation countdown, "Volver a grabar" once (practice only).
- Microphone check before the first spoken exercise of each session; "No puedo hablar ahora" switches spoken exercises of the session to written/listening equivalents (asked to the API, which decides).
- Integrity signals sent to the API: page visibility, blur duration, paste attempts (blocked), large text bursts. Text fields: `spellcheck=false`, `autocomplete=off`, `autocorrect=off`. The API decides consequences (KB 05 §4).
- Audio replay limits per type are enforced in the UI and validated by the API.

## 4. Tests

Each view: answering, timeout, submitted states (Testing Library). Player: resume, exit confirmation, polling until graded (mocked API). E2E flows 2 and 3 ([`../engineering/testing.md`](../engineering/testing.md) §4).
