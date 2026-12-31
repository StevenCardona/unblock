import type { Express } from 'express';
import supertest from 'supertest';
import { vi } from 'vitest';

import type { EmailContent } from '@/infrastructure/email/email';

import { testOrigin } from './create-test-dependencies.ts';
import type { FakeEmailSender } from './fake-email-sender.ts';

export const testPassword = 'a long enough password';

export const signUpDetails = {
  consents: { termsVersion: '0.1-draft', privacyVersion: '0.1-draft', isAdult: true },
  uiLanguage: 'es',
  timezone: 'America/Bogota',
};

/** A browser: it keeps its cookies between requests and sends the origin of the web. */
export function createTestBrowser(app: Express) {
  return supertest.agent(app).set('origin', testOrigin);
}

/** Signs a person up and confirms the email. Returns their browser, already with a session. */
export async function createTestSession(app: Express, emailSender: FakeEmailSender, email: string) {
  const browser = createTestBrowser(app);

  await browser
    .post('/api/auth/sign-up/email')
    .send({ name: 'Ana', email, password: testPassword, ...signUpDetails })
    .expect(200);

  const code = await waitForCode(emailSender, email, 'verification-code');
  await browser.post('/api/auth/email-otp/verify-email').send({ email, otp: code }).expect(200);

  return browser;
}

/** Emails go out after the response, so the test waits for the last one of a kind and empties that kind. */
export async function waitForCode(
  emailSender: FakeEmailSender,
  to: string,
  template: 'verification-code' | 'sign-in-code' | 'reset-code',
): Promise<string> {
  const content = await waitForEmail(emailSender, to, template);

  if (!('variables' in content) || !('code' in content.variables)) {
    throw new Error(`The email ${template} has no code`);
  }

  return content.variables.code;
}

export async function waitForEmail(
  emailSender: FakeEmailSender,
  to: string,
  template: EmailContent['template'],
): Promise<EmailContent> {
  return vi.waitFor(() => {
    const index = emailSender.sentEmails.findIndex((email) => email.to === to && email.content.template === template);
    const [email] = index === -1 ? [] : emailSender.sentEmails.splice(index, 1);

    if (!email) {
      throw new Error(`No email ${template} was sent`);
    }

    return email.content;
  });
}
