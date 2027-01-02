import type { AdminMe } from '@unblock/contracts/admin/admin-account';

import { authClient } from '@/lib/authClient';
import type { ApiClient } from '@/shared/api/ApiClient';
import { ApiError } from '@/shared/api/ApiError';

type AuthAnswer<AnswerData> = {
  data: AnswerData | null;
  error: { status: number; code?: string | undefined } | null;
};

/** Better Auth returns its errors: here they become the same `ApiError` as in the rest of the API. */
async function readAnswer<AnswerData>(request: Promise<AuthAnswer<AnswerData>>): Promise<AnswerData> {
  let answer: AuthAnswer<AnswerData>;

  try {
    answer = await request;
  } catch {
    throw new ApiError({ status: 0, code: 'server.unavailable' });
  }

  if (answer.error || !answer.data) {
    const { status = 0, code = 'server.unavailable' } = answer.error ?? {};
    throw new ApiError({ status, code });
  }

  return answer.data;
}

export function getAdminMe(apiClient: ApiClient): Promise<AdminMe> {
  return apiClient.get('/api/admin/me');
}

/** What the authenticator app needs, and the codes that replace it if the phone is lost. */
export type AuthenticatorSetUp = { totpUri: string; recoveryCodes: string[] };

export type SignInResult = { nextStep: 'code' } | { nextStep: 'set-up'; authenticator: AuthenticatorSetUp };

/** The first time there is no authenticator app yet, and asking for a new one needs the password again. */
export async function signIn(credentials: { email: string; password: string }): Promise<SignInResult> {
  const answer = await readAnswer(authClient.signIn.email(credentials));

  if ('twoFactorRedirect' in answer) {
    return { nextStep: 'code' };
  }

  const setUp = await readAnswer(authClient.twoFactor.enable({ password: credentials.password }));

  // By default Better Auth prepares an authenticator app; the codes by email do not exist in the panel
  if (!('totpURI' in setUp)) {
    throw new ApiError({ status: 0, code: 'server.unexpected' });
  }

  return { nextStep: 'set-up', authenticator: { totpUri: setUp.totpURI, recoveryCodes: setUp.backupCodes } };
}

/** Turns the app on the first time, and opens the panel every time. */
export async function verifyAuthenticatorCode(code: string): Promise<void> {
  await readAnswer(authClient.twoFactor.verifyTotp({ code }));
}

export async function verifyRecoveryCode(code: string): Promise<void> {
  await readAnswer(authClient.twoFactor.verifyBackupCode({ code }));
}

export async function requestPasswordReset(email: string): Promise<void> {
  await readAnswer(authClient.emailOtp.requestPasswordReset({ email }));
}

export type PasswordReset = { email: string; code: string; password: string };

export async function resetPassword({ email, code, password }: PasswordReset): Promise<void> {
  await readAnswer(authClient.emailOtp.resetPassword({ email, otp: code, password }));
}

export async function signOut(): Promise<void> {
  await readAnswer(authClient.signOut());
}
