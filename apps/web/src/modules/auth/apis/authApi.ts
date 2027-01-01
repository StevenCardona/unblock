import type { UiLanguage } from '@unblock/contracts/profile/ui-language';
import type { SignUpDetails } from '@unblock/contracts/auth/sign-up';

import { authClient } from '@/lib/authClient';
import { ApiError } from '@/shared/api/ApiError';
import { httpClient } from '@/shared/api/httpClient';
import { getCurrentLegalDocument } from '@/shared/api/legalDocumentsApi';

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

export type SignUpRequest = { email: string; password: string; uiLanguage: UiLanguage };

/** Accepts the legal texts in force now. The person already ticked the three consents in the form. */
export async function signUp({ email, password, uiLanguage }: SignUpRequest): Promise<void> {
  const [terms, privacy] = await Promise.all([
    getCurrentLegalDocument(httpClient, 'terms'),
    getCurrentLegalDocument(httpClient, 'privacy'),
  ]);
  const details: SignUpDetails = {
    consents: { termsVersion: terms.version, privacyVersion: privacy.version, isAdult: true },
    uiLanguage,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };

  // The onboarding asks for the name (KB 03)
  await readAnswer(authClient.signUp.email({ name: '', email, password, ...details }));
}

export async function sendVerificationCode(email: string): Promise<void> {
  await readAnswer(authClient.emailOtp.sendVerificationOtp({ email, type: 'email-verification' }));
}

/** Opens the session too. */
export async function verifyEmail({ email, code }: { email: string; code: string }): Promise<void> {
  await readAnswer(authClient.emailOtp.verifyEmail({ email, otp: code }));
}

export type SignInResult = 'signed-in' | 'code-sent';

/** On a remembered device it opens the session; on any other it sends the code of the second step. */
export async function signIn(credentials: { email: string; password: string }): Promise<SignInResult> {
  const answer = await readAnswer(authClient.signIn.email(credentials));

  if ('twoFactorRedirect' in answer) {
    await sendSecondFactorCode();

    return 'code-sent';
  }

  return 'signed-in';
}

export async function sendSecondFactorCode(): Promise<void> {
  await readAnswer(authClient.twoFactor.sendOtp());
}

export async function verifySecondFactor(answer: { code: string; trustDevice: boolean }): Promise<void> {
  await readAnswer(authClient.twoFactor.verifyOtp(answer));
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
