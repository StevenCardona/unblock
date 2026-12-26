import type { AnswerEvaluateInput, AnswerEvaluateOutput } from './answer-evaluate/answer-evaluate.schemas.ts';
import { answerEvaluateCapability } from './answer-evaluate/answer-evaluate.capability.ts';
import type { Capability } from './capability.ts';
import { exerciseGenerateCapability } from './exercise-generate/exercise-generate.capability.ts';
import type { ExerciseGenerateInput, ExerciseGenerateOutput } from './exercise-generate/exercise-generate.schemas.ts';

type CapabilityTypes = {
  'answer.evaluate': { input: AnswerEvaluateInput; output: AnswerEvaluateOutput };
  'exercise.generate': { input: ExerciseGenerateInput; output: ExerciseGenerateOutput };
};

export type CapabilityName = keyof CapabilityTypes;
export type CapabilityInput<Name extends CapabilityName> = CapabilityTypes[Name]['input'];
export type CapabilityOutput<Name extends CapabilityName> = CapabilityTypes[Name]['output'];

export const capabilityRegistry: {
  readonly [Name in CapabilityName]: Capability<CapabilityInput<Name>, CapabilityOutput<Name>>;
} = {
  'answer.evaluate': answerEvaluateCapability,
  'exercise.generate': exerciseGenerateCapability,
};
