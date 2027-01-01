import { readAvatarAnswer } from '@unblock/contracts/avatar/avatar-answer';
import { findAnswerProblems } from '@unblock/contracts/onboarding/find-answer-problems';
import type { OnboardingAnswers, OnboardingResponse } from '@unblock/contracts/onboarding/onboarding';

import type { AppDependencies, DatabaseExecutor } from '@/dependencies';
import { OnboardingAnswersRepository } from '@/modules/onboarding/repositories/onboarding-answers.repository';
import { findDateProblems } from '@/modules/onboarding/rules/find-date-problems';
import { isUnderage } from '@/modules/onboarding/rules/is-underage';
import { projectAnswers } from '@/modules/onboarding/rules/project-answers';
import { GetOnboardingUseCase } from '@/modules/onboarding/use-cases/get-onboarding/get-onboarding.use-case';
import { UserProfilesRepository } from '@/modules/profile/repositories/user-profiles.repository';
import { SaveAvatarUseCase } from '@/modules/profile/use-cases/save-avatar/save-avatar.use-case';
import { UpdateProfileUseCase } from '@/modules/profile/use-cases/update-profile/update-profile.use-case';
import { conflict, forbidden, notFound, validationFailed } from '@/shared/errors/app-error';
import type { Actor } from '@/shared/http/access';
import { toUserLocalDate } from '@/shared/time/to-user-local-date';

type StepAnswers = { step: number; answers: OnboardingAnswers };

/** Saves the answers of one screen, as given and in the profile. Saving them again replaces them (KB 03 §1). */
export class SaveOnboardingStepUseCase {
  private readonly getOnboarding: GetOnboardingUseCase;
  private readonly updateProfile = new UpdateProfileUseCase();
  private readonly saveAvatar = new SaveAvatarUseCase();

  constructor(private readonly dependencies: Pick<AppDependencies, 'database' | 'clock'>) {
    this.getOnboarding = new GetOnboardingUseCase(dependencies);
  }

  async execute(actor: Actor, { step, answers }: StepAnswers): Promise<OnboardingResponse> {
    const savedOnboarding = await this.dependencies.database.transaction(async (tx) => {
      const today = await this.checkAnswers(actor, { step, answers }, tx);

      await this.saveAnswers(actor.userId, answers, tx);

      const birthDate = answers['birth_date']?.[0];
      if (birthDate !== undefined && isUnderage(birthDate, today)) {
        await this.blockAccount(actor.userId, tx);

        return undefined;
      }

      return this.getOnboarding.execute(actor, tx);
    });

    // After the transaction: an error inside it would undo the block
    if (!savedOnboarding) {
      throw forbidden('onboarding.underage');
    }

    return savedOnboarding;
  }

  /** Returns the learner's day. */
  private async checkAnswers(actor: Actor, { step, answers }: StepAnswers, tx: DatabaseExecutor): Promise<string> {
    const found = await new UserProfilesRepository(tx).findWithUser(actor.userId);

    if (found?.profile.onboardingCompletedAt) {
      throw conflict('onboarding.completed');
    }

    const onboarding = await this.getOnboarding.execute(actor, tx);
    const questions = onboarding.steps.find((candidate) => candidate.step === step)?.questions;

    if (!questions) {
      throw notFound('onboarding.step_not_found');
    }

    const answerProblems = findAnswerProblems(questions, answers);
    if (answerProblems.length > 0) {
      throw validationFailed('request.invalid', answerProblems);
    }

    const today = toUserLocalDate(this.dependencies.clock.now(), onboarding.timezone);
    const dateProblems = findDateProblems(questions, answers, today);
    if (dateProblems.length > 0) {
      throw validationFailed('request.invalid', dateProblems);
    }

    return today;
  }

  private async saveAnswers(userId: string, answers: OnboardingAnswers, tx: DatabaseExecutor): Promise<void> {
    const answersRepository = new OnboardingAnswersRepository(tx);
    const answeredAt = this.dependencies.clock.now();
    const previousRole = (await answersRepository.listByUser(userId)).find(({ questionKey }) => questionKey === 'role');
    const newRole = answers['role']?.[0];

    await answersRepository.saveMany(
      Object.entries(answers).map(([questionKey, values]) => ({ userId, questionKey, values, answeredAt })),
    );
    await this.updateProfile.execute(userId, projectAnswers(answers), tx);

    const avatar = readAvatarAnswer(answers['avatar'] ?? []);
    if (avatar) {
      await this.saveAvatar.execute(userId, avatar, tx);
    }

    // The tools depend on the role, so another role asks for them again
    if (newRole !== undefined && previousRole && previousRole.values[0] !== newRole) {
      await answersRepository.delete(userId, 'stack');
      await this.updateProfile.execute(userId, { stack: null }, tx);
    }
  }

  /** KB 02 §7. S36 deletes the data seven days after the request. */
  private async blockAccount(userId: string, tx: DatabaseExecutor): Promise<void> {
    const change = { accountStatus: 'blocked' as const, deletionRequestedAt: this.dependencies.clock.now() };

    await this.updateProfile.execute(userId, change, tx);
  }
}
