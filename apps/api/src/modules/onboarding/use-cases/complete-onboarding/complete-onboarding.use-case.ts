import type { AppDependencies, DatabaseExecutor } from '@/dependencies';
import { OnboardingAnswersRepository } from '@/modules/onboarding/repositories/onboarding-answers.repository';
import { estimateInitialSublevels } from '@/modules/onboarding/rules/estimate-initial-sublevels';
import { GetOnboardingUseCase } from '@/modules/onboarding/use-cases/get-onboarding/get-onboarding.use-case';
import { UserProfilesRepository } from '@/modules/profile/repositories/user-profiles.repository';
import { UpdateProfileUseCase } from '@/modules/profile/use-cases/update-profile/update-profile.use-case';
import { conflict } from '@/shared/errors/app-error';
import type { Actor } from '@/shared/http/access';

/** Ends the onboarding and keeps the hypothesis of each skill for the placement test (KB 03 §6). */
export class CompleteOnboardingUseCase {
  private readonly getOnboarding: GetOnboardingUseCase;
  private readonly updateProfile = new UpdateProfileUseCase();

  constructor(private readonly dependencies: Pick<AppDependencies, 'database' | 'clock'>) {
    this.getOnboarding = new GetOnboardingUseCase(dependencies);
  }

  async execute(actor: Actor): Promise<void> {
    await this.dependencies.database.transaction(async (tx) => {
      const found = await new UserProfilesRepository(tx).findWithUser(actor.userId);

      // A repeated request, for example after losing the first response
      if (found?.profile.onboardingCompletedAt) {
        return;
      }

      const { currentStep } = await this.getOnboarding.execute(actor, tx);
      if (currentStep !== null) {
        throw conflict('onboarding.incomplete');
      }

      const selfLevel = await this.readSelfLevel(actor.userId, tx);
      const change = {
        selfLevel,
        initialSublevels: estimateInitialSublevels(selfLevel),
        onboardingCompletedAt: this.dependencies.clock.now(),
      };

      await this.updateProfile.execute(actor.userId, change, tx);
    });
  }

  private async readSelfLevel(userId: string, tx: DatabaseExecutor) {
    const answers = await new OnboardingAnswersRepository(tx).listByUser(userId);
    const readLevel = (questionKey: string) =>
      Number(answers.find((answer) => answer.questionKey === questionKey)?.values[0]);

    return {
      L: readLevel('self_level_listening'),
      S: readLevel('self_level_speaking'),
      R: readLevel('self_level_reading'),
      W: readLevel('self_level_writing'),
    };
  }
}
