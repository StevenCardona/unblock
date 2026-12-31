import { signUpDetailsSchema } from '@unblock/contracts/auth/sign-up';

import type { AppDependencies } from '@/dependencies';
import { RecordSignUpConsentsUseCase } from '@/modules/privacy/use-cases/record-sign-up-consents/record-sign-up-consents.use-case';
import { CreateProfileUseCase } from '@/modules/profile/use-cases/create-profile/create-profile.use-case';
import { UsersRepository } from '@/modules/auth/repositories/users.repository';

type SignUp = { userId: string; signUpBody: unknown; ip: string | null; userAgent: string | null };

/** Creates the profile and records the consents of a user that Better Auth just created. */
export class RegisterLearnerUseCase {
  private readonly createProfile = new CreateProfileUseCase();
  private readonly recordSignUpConsents: RecordSignUpConsentsUseCase;

  constructor(private readonly dependencies: Pick<AppDependencies, 'database' | 'clock'>) {
    this.recordSignUpConsents = new RecordSignUpConsentsUseCase(dependencies);
  }

  async execute({ userId, signUpBody, ip, userAgent }: SignUp): Promise<void> {
    const { database } = this.dependencies;

    try {
      const { consents, uiLanguage, timezone } = signUpDetailsSchema.parse(signUpBody);

      await database.transaction(async (tx) => {
        await this.createProfile.execute({ userId, uiLanguage, timezone }, tx);
        await this.recordSignUpConsents.execute({ userId, consents, ip, userAgent }, tx);
      });
    } catch (error) {
      // Better Auth already saved the user in its own transaction: without consents that user must not exist
      await new UsersRepository(database).delete(userId);
      throw error;
    }
  }
}
