import { randomUUIDv7 } from 'node:crypto';

import { accounts } from '@unblock/db/schema/auth/accounts';
import { sessions } from '@unblock/db/schema/auth/sessions';
import { twoFactors } from '@unblock/db/schema/auth/two-factors';
import { users } from '@unblock/db/schema/auth/users';
import { verifications } from '@unblock/db/schema/auth/verifications';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { betterAuth } from 'better-auth';
import { admin, emailOTP, haveIBeenPwned, twoFactor } from 'better-auth/plugins';

import type { AppDependencies } from '@/dependencies';

import { createAuthHooks } from './auth-hooks.ts';
import type { AuthSettings } from './auth-settings.ts';
import { SignInLockout } from './sign-in-lockout.ts';
import { RegisterLearnerUseCase } from './use-cases/register-learner/register-learner.use-case.ts';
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

const secondsPerDay = 24 * 60 * 60;

/** Better Auth with the rules of KB 02. Only the endpoints listed in `auth.routes.ts` are reachable. */
export function createAuth(dependencies: AuthDependencies, config: AuthConfig, settings: AuthSettings) {
  const { database, logger } = dependencies;
  const registerLearner = new RegisterLearnerUseCase(dependencies);
  const sendAccountEmail = new SendAccountEmailUseCase(dependencies);
  const { codeLength, codeExpiryMinutes, codeMaxAttempts } = settings;

  return betterAuth({
    appName: 'Unblock',
    baseURL: config.webOrigin,
    basePath: '/api/auth',
    secret: config.secret,
    trustedOrigins: [config.webOrigin, config.adminOrigin],
    database: drizzleAdapter(database, {
      provider: 'pg',
      transaction: true,
      schema: { user: users, session: sessions, account: accounts, verification: verifications, twoFactor: twoFactors },
    }),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: settings.passwordMinLength,
      revokeSessionsOnPasswordReset: true,
      // The answer on screen is the same as for a new email, so only the owner finds out
      onExistingUserSignUp: ({ user }) =>
        sendAccountEmail.execute({ user, content: { template: 'already-registered' } }),
      onPasswordReset: ({ user }) => sendAccountEmail.execute({ user, content: { template: 'password-changed' } }),
    },
    emailVerification: { sendOnSignUp: true, sendOnSignIn: true, autoSignInAfterVerification: true },
    session: { expiresIn: settings.sessionDays * secondsPerDay },
    hooks: createAuthHooks(dependencies, new SignInLockout(dependencies, config.secret)),
    databaseHooks: {
      user: {
        create: {
          // The code by email at every password sign-in is the second factor of everybody (D-05)
          before: (user) => Promise.resolve({ data: { ...user, twoFactorEnabled: true } }),
          after: async (user, context) => {
            await registerLearner.execute({
              userId: user.id,
              signUpBody: context?.body,
              ip: context?.headers?.get(clientIpHeader) ?? null,
              userAgent: context?.headers?.get('user-agent') ?? null,
            });
          },
        },
      },
    },
    plugins: [
      emailOTP({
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
      }),
      twoFactor({
        trustDeviceMaxAge: settings.trustedDeviceDays * secondsPerDay,
        // Leaves time to ask for a second code and use it
        twoFactorCookieMaxAge: codeExpiryMinutes * 60 * 2,
        otpOptions: {
          digits: codeLength,
          period: codeExpiryMinutes,
          allowedAttempts: codeMaxAttempts,
          storeOTP: 'hashed',
          sendOTP: ({ user, otp }) =>
            sendAccountEmail.execute({
              user,
              content: { template: 'sign-in-code', variables: { code: otp, expiresInMinutes: codeExpiryMinutes } },
            }),
        },
      }),
      admin(),
      haveIBeenPwned({ enabled: config.refusesLeakedPasswords }),
    ],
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
      cookiePrefix: 'unblock',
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
  });
}

export type Auth = ReturnType<typeof createAuth>;
