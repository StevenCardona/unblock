import { signUpDetailsSchema } from '@unblock/contracts/auth/sign-up';

import type { AppDependencies } from '@/dependencies';
import { LegalDocumentsRepository } from '@/modules/privacy/repositories/legal-documents.repository';
import { UsersRepository } from '@/modules/auth/repositories/users.repository';

/**
 * Runs before Better Auth creates a user. Returns false when a consent is missing or was given to a legal text that is
 * no longer in force (KB 13 §2).
 */
export class PrepareSignUpUseCase {
  constructor(private readonly dependencies: Pick<AppDependencies, 'database' | 'clock'>) {}

  async execute(email: string, signUpBody: unknown): Promise<boolean> {
    const { database, clock } = this.dependencies;
    const details = signUpDetailsSchema.safeParse(signUpBody);

    if (!details.success) {
      return false;
    }

    const legalDocuments = new LegalDocumentsRepository(database);
    const now = clock.now();
    const [terms, privacy] = await Promise.all([
      legalDocuments.findCurrent('terms', now),
      legalDocuments.findCurrent('privacy', now),
    ]);
    const { termsVersion, privacyVersion } = details.data.consents;

    if (terms?.version !== termsVersion || privacy?.version !== privacyVersion) {
      return false;
    }

    // Someone who left before confirming the email starts again, with the password and consents of this time
    await new UsersRepository(database).deleteUnverified(email);

    return true;
  }
}
