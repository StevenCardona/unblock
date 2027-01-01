import { betterAuth } from 'better-auth';
import { admin, haveIBeenPwned, twoFactor } from 'better-auth/plugins';

import {
  buildAuthOptions,
  clientIpHeader,
  createEmailCodes,
  secondsPerDay,
  type AuthConfig,
  type AuthDependencies,
} from './auth-options.ts';
import type { AuthSettings } from './auth-settings.ts';
import { RegisterLearnerUseCase } from './use-cases/register-learner/register-learner.use-case.ts';
import { SendAccountEmailUseCase } from './use-cases/send-account-email/send-account-email.use-case.ts';

/** Better Auth for learners, with the rules of KB 02. Only the endpoints listed in `auth.routes.ts` are reachable. */
export function createAuth(dependencies: AuthDependencies, config: AuthConfig, settings: AuthSettings) {
  const registerLearner = new RegisterLearnerUseCase(dependencies);
  const sendAccountEmail = new SendAccountEmailUseCase(dependencies);
  const options = buildAuthOptions(dependencies, config, settings);
  const { codeLength, codeExpiryMinutes, codeMaxAttempts } = settings;

  return betterAuth({
    ...options,
    baseURL: config.webOrigin,
    basePath: '/api/auth',
    trustedOrigins: [config.webOrigin],
    advanced: { ...options.advanced, cookiePrefix: 'unblock' },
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
      createEmailCodes(dependencies, settings),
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
  });
}

export type Auth = ReturnType<typeof createAuth>;
