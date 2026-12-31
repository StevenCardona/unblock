import type { AppDependencies } from '@/dependencies';
import { UserProfilesRepository } from '@/modules/profile/repositories/user-profiles.repository';

type AccountEmail = Pick<Parameters<AppDependencies['emailSender']['send']>[0], 'content'> & {
  user: { id: string; email: string };
};

/** Sends an email about the account in the language the person uses the product in. */
export class SendAccountEmailUseCase {
  constructor(private readonly dependencies: Pick<AppDependencies, 'database' | 'emailSender'>) {}

  async execute({ user, content }: AccountEmail): Promise<void> {
    const { database, emailSender } = this.dependencies;
    const uiLanguage = await new UserProfilesRepository(database).findUiLanguage(user.id);

    await emailSender.send({ to: user.email, locale: uiLanguage ?? 'es', content });
  }
}
