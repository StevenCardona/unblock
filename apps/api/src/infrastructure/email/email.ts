import type { UiLanguage } from '@unblock/contracts/profile/ui-language';

type CodeVariables = { code: string; expiresInMinutes: number };

/** Every email the product sends and the values its text needs. */
export type EmailContent =
  | { template: 'verification-code' | 'sign-in-code' | 'reset-code'; variables: CodeVariables }
  | { template: 'password-changed' | 'already-registered' }
  | { template: 'sign-in-locked'; variables: { lockoutMinutes: number } }
  | { template: 'admin-invitation'; variables: { setPasswordUrl: string } };

export type Email = { to: string; locale: UiLanguage; content: EmailContent };

export type RenderedEmail = { subject: string; text: string; html: string };
