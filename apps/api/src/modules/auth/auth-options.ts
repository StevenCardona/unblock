import { randomUUIDv7 } from 'node:crypto';

import { accounts } from '@unblock/db/schema/auth/accounts';
import { sessions } from '@unblock/db/schema/auth/sessions';
import { twoFactors } from '@unblock/db/schema/auth/two-factors';
import { users } from '@unblock/db/schema/auth/users';
import { verifications } from '@unblock/db/schema/auth/verifications';
import type { BetterAuthOptions } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { emailOTP } from 'better-auth/plugins';

import type { AppDependencies } from '@/dependencies';

import { createAuthHooks } from './auth-hooks.ts';
import type { AuthSettings } from './auth-settings.ts';
import { SignInLockout } from './sign-in-lockout.ts';
import { SendAccountEmailUseCase } from './use-cases/send-account-email/send-account-email.use-case.ts';

export type AuthDependencies = Pick<AppDependencies, 'database' | 'clock' | 'settings' | 'emailSender' | 'logger'>;

export type AuthConfig = {
  secret: string;
  webOrigin: string;
  adminOrigin: string;
  isProduction: boolean;
  /** Asks Have I Been Pwned with 5 characters of the hash of the password. Tests turn it off. */
  refusesLeakedPasswords: boolean;
};

/** The header where `AuthService` leaves the address that Express trusts. */
export const clientIpHeader = 'x-client-ip';

export const secondsPerDay = 24 * 60 * 60;

/** What the web and the panel have in common: tables, lockout, session length and technical options. */
export function buildAuthOptions(dependencies: AuthDependencies, config: AuthConfig, settings: AuthSettings) {
  const { database, logger } = dependencies;

  return {
    appName: 'Unblock',
    secret: config.secret,
    database: drizzleAdapter(database, {
      provider: 'pg',
      transaction: true,
      schema: { user: users, session: sessions, account: accounts, verification: verifications, twoFactor: twoFactors },
    }),
    session: {
      expiresIn: settings.sessionDays * secondsPerDay,
      additionalFields: { twoFactorVerified: { type: 'boolean', defaultValue: false, input: false } },
    },
    hooks: createAuthHooks(dependencies, new SignInLockout(dependencies, config.secret)),
    // Our own policies limit the routes, with their maximums in app_settings
    rateLimit: { enabled: false },
    telemetry: { enabled: false },
    logger: {
      level: 'warn',
      // Only the message: the details can carry an email
      log: (level, message) => {
        logger[level === 'error' ? 'error' : 'warn']({ source: 'better-auth' }, message);
      },
    },
    advanced: {
      useSecureCookies: config.isProduction,
      // Better Auth turns this check off by itself under a test runner
      disableOriginCheck: false,
      ipAddress: { ipAddressHeaders: [clientIpHeader] },
      database: { generateId: () => randomUUIDv7() },
      // Answers without waiting for the email, so the time it takes does not tell whether the account exists
      backgroundTasks: {
        handler: (task) => {
          void task;
        },
      },
    },
  } satisfies BetterAuthOptions;
}

/** The codes by email that confirm an address or allow a new password. */
export function createEmailCodes(dependencies: AuthDependencies, settings: AuthSettings) {
  const sendAccountEmail = new SendAccountEmailUseCase(dependencies);
  const { codeLength, codeExpiryMinutes, codeMaxAttempts } = settings;

  return emailOTP({
    otpLength: codeLength,
    expiresIn: codeExpiryMinutes * 60,
    allowedAttempts: codeMaxAttempts,
    storeOTP: 'hashed',
    disableSignUp: true,
    overrideDefaultEmailVerification: true,
    sendVerificationOTP: async ({ email, otp, type }, context) => {
      const owner = await context?.context.internalAdapter.findUserByEmail(email);

      if (owner) {
        await sendAccountEmail.execute({
          user: owner.user,
          content: {
            template: type === 'forget-password' ? 'reset-code' : 'verification-code',
            variables: { code: otp, expiresInMinutes: codeExpiryMinutes },
          },
        });
      }
    },
  });
}
