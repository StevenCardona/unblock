import { defaultAvatarConfig } from '@unblock/contracts/avatar/avatar';
import { toAvatarAnswer } from '@unblock/contracts/avatar/avatar-answer';
import type {
  OnboardingOptionResponse,
  OnboardingQuestionResponse,
  OnboardingResponse,
  OnboardingStepResponse,
} from '@unblock/contracts/onboarding/onboarding';

import type { AppDependencies, DatabaseExecutor } from '@/dependencies';
import { OnboardingAnswersRepository } from '@/modules/onboarding/repositories/onboarding-answers.repository';
import { OnboardingQuestionsRepository } from '@/modules/onboarding/repositories/onboarding-questions.repository';
import { suggestCountry } from '@/modules/onboarding/rules/suggest-country';
import { UserProfilesRepository } from '@/modules/profile/repositories/user-profiles.repository';
import { unauthenticated } from '@/shared/errors/app-error';
import type { Actor } from '@/shared/http/access';

/** The questions in the learner's language, with what they already answered (KB 03 §1). */
export class GetOnboardingUseCase {
  constructor(private readonly dependencies: Pick<AppDependencies, 'database'>) {}

  async execute(actor: Actor, executor: DatabaseExecutor = this.dependencies.database): Promise<OnboardingResponse> {
    const found = await new UserProfilesRepository(executor).findWithUser(actor.userId);

    if (!found) {
      throw unauthenticated();
    }

    const { user, profile } = found;
    const questions = await new OnboardingQuestionsRepository(executor).listQuestions();
    const options = await new OnboardingQuestionsRepository(executor).listOptions();
    const answers = await new OnboardingAnswersRepository(executor).listByUser(actor.userId);
    const isSpanish = profile.uiLanguage === 'es';
    const steps: OnboardingStepResponse[] = [];

    for (const question of questions) {
      const questionOptions: OnboardingOptionResponse[] = options
        .filter(({ questionKey }) => questionKey === question.key)
        .filter(({ roles }) => roles === null || (profile.role !== null && roles.includes(profile.role)))
        .map((option) => ({
          value: option.value,
          label: isSpanish ? option.labelEs : option.labelEn,
          description: isSpanish ? option.descriptionEs : option.descriptionEn,
          icon: option.icon,
        }));
      const questionResponse: OnboardingQuestionResponse = {
        key: question.key,
        type: question.type,
        label: isSpanish ? question.labelEs : question.labelEn,
        config: question.config,
        options: questionOptions,
        answer: answers.find(({ questionKey }) => questionKey === question.key)?.values ?? null,
        suggestion: suggestAnswer(question.key, questionOptions, { name: user.name, timezone: profile.timezone }),
      };
      const currentStep = steps.at(-1);

      if (currentStep?.step === question.step) {
        currentStep.questions.push(questionResponse);
      } else {
        const title = isSpanish ? question.titleEs : question.titleEn;

        steps.push({
          step: question.step,
          title: title ?? questionResponse.label,
          description: isSpanish ? question.descriptionEs : question.descriptionEn,
          questions: [questionResponse],
        });
      }
    }

    return { steps, currentStep: findCurrentStep(steps), timezone: profile.timezone };
  }
}

function findCurrentStep(steps: OnboardingStepResponse[]): number | null {
  const pendingStep = steps.find(({ questions }) => questions.some(({ answer }) => answer === null));

  return pendingStep?.step ?? null;
}

function suggestAnswer(
  questionKey: string,
  options: OnboardingOptionResponse[],
  { name, timezone }: { name: string; timezone: string },
): string[] {
  if (questionKey === 'avatar') {
    return toAvatarAnswer(defaultAvatarConfig);
  }

  const suggestions: Record<string, string | undefined> = {
    display_name: name,
    country: suggestCountry(
      timezone,
      options.map(({ value }) => value),
    ),
  };
  const suggestion = suggestions[questionKey];

  return suggestion ? [suggestion] : [];
}
