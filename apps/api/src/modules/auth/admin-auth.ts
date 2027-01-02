import { betterAuth } from 'better-auth';
import { APIError } from 'better-auth/api';
import { admin, haveIBeenPwned, twoFactor } from 'better-auth/plugins';

import { buildAuthOptions, createEmailCodes, type AuthConfig, type AuthDependencies } from './auth-options.ts';
import type { AuthSettings } from './auth-settings.ts';
import { AdminsRepository } from './repositories/admins.repository.ts';
import { SendAccountEmailUseCase } from './use-cases/send-account-email/send-account-email.use-case.ts';

/**
 * Better Auth for the panel (KB 11 §1): its own cookie, no sign-up, and the authenticator app at every sign-in. Only the
 * endpoints listed in `auth.admin-routes.ts` are reachable.
 */
export function createAdminAuth(dependencies: AuthDependencies, config: AuthConfig, settings: AuthSettings) {
  const admins = new AdminsRepository(dependencies.database);
  const sendAccountEmail = new SendAccountEmailUseCase(dependencies);
  const options = buildAuthOptions(dependencies, config, settings);

  return betterAuth({
    ...options,
    baseURL: config.adminOrigin,
    basePath: '/api/admin/auth',
    trustedOrigins: [config.adminOrigin],
    advanced: { ...options.advanced, cookiePrefix: 'unblock-admin' },
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: settings.passwordMinLength,
      revokeSessionsOnPasswordReset: true,
      onPasswordReset: ({ user }) => sendAccountEmail.execute({ user, content: { template: 'password-changed' } }),
    },
    databaseHooks: {
      session: {
        create: {
          before: async ({ userId }) => {
            if (!(await admins.find(userId))) {
              // Same answer as a wrong password: a learner does not find out that the password is right
              throw new APIError('UNAUTHORIZED', {
                code: 'INVALID_EMAIL_OR_PASSWORD',
                message: 'Invalid email or password',
              });
            }
          },
        },
      },
    },
    plugins: [
      createEmailCodes(dependencies, settings),
      // No device is remembered: a trust that lasts nothing never skips the code
      twoFactor({ trustDeviceMaxAge: 0 }),
      admin(),
      haveIBeenPwned({ enabled: config.refusesLeakedPasswords }),
    ],
  });
}

export type AdminAuth = ReturnType<typeof createAdminAuth>;
