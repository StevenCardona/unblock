import { consentsRequiredCode } from '@unblock/contracts/auth/sign-up';
import { APIError, createAuthMiddleware, getSessionFromCtx } from 'better-auth/api';
import { z } from 'zod';

import type { AppDependencies } from '@/dependencies';

import { UsersRepository } from './repositories/users.repository.ts';
import type { SignInLockout } from './sign-in-lockout.ts';
import { PrepareSignUpUseCase } from './use-cases/prepare-sign-up/prepare-sign-up.use-case.ts';
import { SendAccountEmailUseCase } from './use-cases/send-account-email/send-account-email.use-case.ts';

type HookDependencies = Pick<AppDependencies, 'database' | 'clock' | 'settings' | 'emailSender'>;
type HookContext = Parameters<Parameters<typeof createAuthMiddleware>[0]>[0];

/** Endpoints that check a password or a code, so their failures count for the lockout. */
const attemptPaths = [
  '/sign-in/email',
  '/two-factor/verify-otp',
  '/two-factor/verify-totp',
  '/two-factor/verify-backup-code',
  '/email-otp/verify-email',
  '/email-otp/reset-password',
];
const wrongAttemptCodes = ['INVALID_EMAIL_OR_PASSWORD', 'INVALID_CODE', 'INVALID_BACKUP_CODE', 'INVALID_OTP'];
/** The ones that prove the person has their authenticator app. */
const authenticatorPaths = ['/two-factor/verify-totp', '/two-factor/verify-backup-code'];

const bodyWithEmailSchema = z.object({ email: z.string().toLowerCase() });
const errorBodySchema = z.object({ code: z.string() });

/** Our rules around the endpoints of Better Auth (KB 02 §2–§4). */
export function createAuthHooks(dependencies: HookDependencies, signInLockout: SignInLockout) {
  const prepareSignUp = new PrepareSignUpUseCase(dependencies);
  const sendAccountEmail = new SendAccountEmailUseCase(dependencies);

  const before = createAuthMiddleware(async (context) => {
    if (context.path === '/sign-up/email') {
      await requireConsents(context);
      return undefined;
    }
    if (attemptPaths.includes(context.path)) {
      await refuseWhileLocked(context);
      return undefined;
    }
    if (context.path === '/two-factor/enable') {
      await refuseSecondAuthenticator(context);
      return undefined;
    }

    // Same answer as a sent code, so it does not tell whether the account exists
    return (await wasCodeJustSent(context)) ? context.json({ success: true }) : undefined;
  });

  const after = createAuthMiddleware(async (context) => {
    if (context.path === '/sign-up/email' && !(context.context.returned instanceof APIError)) {
      // The answer of Better Auth differs slightly when the email already has an account
      return context.json({ success: true });
    }
    if (attemptPaths.includes(context.path)) {
      await countAttempt(context);
    }
    if (authenticatorPaths.includes(context.path)) {
      await markSessionAsVerified(context);
    }

    return undefined;
  });

  return { before, after };

  async function requireConsents(context: HookContext): Promise<void> {
    const email = readBodyEmail(context);
    const isReady = await prepareSignUp.execute(email ?? '', context.body);

    if (!isReady) {
      throw new APIError('BAD_REQUEST', { code: consentsRequiredCode, message: 'Every consent is required' });
    }
  }

  async function refuseWhileLocked(context: HookContext): Promise<void> {
    const email = await findAttemptEmail(context);

    if (email && (await signInLockout.isLocked(email))) {
      throw new APIError('TOO_MANY_REQUESTS', {
        code: 'ACCOUNT_TEMPORARILY_LOCKED',
        message: 'Too many failed attempts',
      });
    }
  }

  async function countAttempt(context: HookContext): Promise<void> {
    const { returned, newSession, internalAdapter, runInBackground } = context.context;

    if (!(returned instanceof APIError)) {
      const email = newSession?.user.email ?? readBodyEmail(context);

      // A correct password alone does not finish a sign-in: the code is still missing
      if (email && context.path !== '/sign-in/email') {
        await signInLockout.clear(email);
      }
      return;
    }

    const errorCode = errorBodySchema.safeParse(returned.body).data?.code;
    const email = await findAttemptEmail(context);

    if (!email || !errorCode || !wrongAttemptCodes.includes(errorCode)) {
      return;
    }

    const lockout = await signInLockout.recordFailure(email);
    const owner = lockout && (await internalAdapter.findUserByEmail(email));

    if (owner) {
      runInBackground(
        sendAccountEmail.execute({ user: owner.user, content: { template: 'sign-in-locked', variables: lockout } }),
      );
    }
  }

  /** Without this, an older session and the password would be enough to replace the app of its owner. */
  async function refuseSecondAuthenticator(context: HookContext): Promise<void> {
    const session = await getSessionFromCtx(context);

    if (session?.user['twoFactorEnabled']) {
      throw new APIError('FORBIDDEN', { code: 'TWO_FACTOR_ALREADY_ENABLED', message: 'The app is already set up' });
    }
  }

  /** Only a session that these endpoints just opened: a wrong code, or one in an older session, opens none. */
  async function markSessionAsVerified(context: HookContext): Promise<void> {
    const { newSession, internalAdapter } = context.context;

    if (newSession) {
      await internalAdapter.updateSession(newSession.session.token, { twoFactorVerified: true });
      await new UsersRepository(dependencies.database).recordSignIn(newSession.user.id, dependencies.clock.now());
    }
  }

  /** KB 02 §2.2: a code can be sent again after 60 seconds. */
  async function wasCodeJustSent(context: HookContext): Promise<boolean> {
    const identifier = await findCodeIdentifier(context);
    const lastCode = identifier && (await context.context.internalAdapter.findVerificationValue(identifier));

    if (!lastCode) {
      return false;
    }

    const resendSeconds = await dependencies.settings.get('auth.code_resend_seconds');

    return dependencies.clock.now().getTime() - lastCode.createdAt.getTime() < resendSeconds * 1000;
  }
}

/** The key under which Better Auth keeps the code that a request asks for. */
async function findCodeIdentifier(context: HookContext): Promise<string | undefined> {
  const email = readBodyEmail(context) ?? '';

  switch (context.path) {
    case '/email-otp/send-verification-otp':
      return `email-verification-otp-${email}`;
    case '/email-otp/request-password-reset':
      return `forget-password-otp-${email}`;
    case '/two-factor/send-otp': {
      const challenge = await readTwoFactorChallenge(context);

      return challenge && `2fa-otp-${challenge}`;
    }
    default:
      return undefined;
  }
}

/** The second step of a sign-in sends only the code: the cookie of the first step says whose it is. */
async function findAttemptEmail(context: HookContext): Promise<string | undefined> {
  const bodyEmail = readBodyEmail(context);

  if (bodyEmail) {
    return bodyEmail;
  }

  const { internalAdapter } = context.context;
  const challenge = await readTwoFactorChallenge(context);
  const pendingSignIn = challenge && (await internalAdapter.findVerificationValue(challenge));
  const user = pendingSignIn && (await internalAdapter.findUserById(pendingSignIn.value));

  return user ? user.email : undefined;
}

async function readTwoFactorChallenge(context: HookContext): Promise<string | undefined> {
  const { name } = context.context.createAuthCookie('two_factor');
  const challenge = await context.getSignedCookie(name, context.context.secret);

  return typeof challenge === 'string' ? challenge : undefined;
}

function readBodyEmail(context: HookContext): string | undefined {
  return bodyWithEmailSchema.safeParse(context.body).data?.email;
}
