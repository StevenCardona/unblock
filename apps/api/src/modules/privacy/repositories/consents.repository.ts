import type { DatabaseExecutor } from '@unblock/db/client';
import { consents, type NewConsent } from '@unblock/db/schema/privacy/consents';

export class ConsentsRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  async insertMany(newConsents: NewConsent[]): Promise<void> {
    await this.executor.insert(consents).values(newConsents);
  }
}
