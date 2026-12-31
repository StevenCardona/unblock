import type { SignUpDetails } from '@unblock/contracts/auth/sign-up';

import type { AppDependencies, DatabaseExecutor } from '@/dependencies';
import { ConsentsRepository } from '@/modules/privacy/repositories/consents.repository';

type SignUpConsents = {
  userId: string;
  consents: SignUpDetails['consents'];
  ip: string | null;
  userAgent: string | null;
};

/** Records the three mandatory consents of a sign-up, with where they were given from (KB 13 §2). */
export class RecordSignUpConsentsUseCase {
  constructor(private readonly dependencies: Pick<AppDependencies, 'clock'>) {}

  async execute({ consents, ...giver }: SignUpConsents, tx: DatabaseExecutor): Promise<void> {
    const consent = { ...giver, granted: true, grantedAt: this.dependencies.clock.now() };

    await new ConsentsRepository(tx).insertMany([
      { ...consent, type: 'terms', version: consents.termsVersion },
      { ...consent, type: 'privacy', version: consents.privacyVersion },
      { ...consent, type: 'adult_declaration', version: null },
    ]);
  }
}
