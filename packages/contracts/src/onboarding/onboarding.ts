import { z } from 'zod';

const onboardingOptionSchema = z.object({
  value: z.string(),
  label: z.string(),
  description: z.string().nullable(),
  icon: z.string().nullable(),
});

export type OnboardingOptionResponse = z.infer<typeof onboardingOptionSchema>;

const onboardingQuestionSchema = z.object({
  key: z.string(),
  type: z.enum(['single', 'multi', 'open', 'slider', 'date', 'time', 'avatar']),
  label: z.string(),
  config: z.object({
    isOptional: z.boolean(),
    min: z.int().nullable(),
    max: z.int().nullable(),
    dates: z.enum(['past', 'future']).nullable(),
  }),
  options: z.array(onboardingOptionSchema),
  /** Null while it is not answered; empty when it was skipped. */
  answer: z.array(z.string()).nullable(),
  /** What the form shows before the first answer. */
  suggestion: z.array(z.string()),
});

export type OnboardingQuestionResponse = z.infer<typeof onboardingQuestionSchema>;

const onboardingStepSchema = z.object({
  step: z.int(),
  title: z.string(),
  description: z.string().nullable(),
  questions: z.array(onboardingQuestionSchema),
});

export type OnboardingStepResponse = z.infer<typeof onboardingStepSchema>;

/** The questions after the sign-up, one step per screen, in the language of the learner (KB 03). */
export const onboardingSchema = z.object({
  steps: z.array(onboardingStepSchema),
  /** First step without an answer. Null when every step has one. */
  currentStep: z.int().nullable(),
  /** IANA name: the reminder time is in this timezone. */
  timezone: z.string(),
});

export type OnboardingResponse = z.infer<typeof onboardingSchema>;

export const onboardingStepParamsSchema = z.object({ step: z.coerce.number().int().min(1).max(100) });

/** Answers of every question of a step, by question key. A skipped question is an empty list. */
export const onboardingAnswersSchema = z.object({
  answers: z.record(z.string().max(60), z.array(z.string().trim().max(600)).max(50)),
});

export type OnboardingAnswers = z.infer<typeof onboardingAnswersSchema>['answers'];
