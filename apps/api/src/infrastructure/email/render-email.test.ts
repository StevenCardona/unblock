import { describe, expect, it } from 'vitest';

import type { EmailContent } from './email.ts';
import { renderEmail } from './render-email.ts';

const code = '042137';
const emails: EmailContent[] = [
  { template: 'verification-code', variables: { code, expiresInMinutes: 10 } },
  { template: 'sign-in-code', variables: { code, expiresInMinutes: 10 } },
  { template: 'reset-code', variables: { code, expiresInMinutes: 10 } },
  { template: 'password-changed' },
  { template: 'already-registered' },
  { template: 'sign-in-locked', variables: { lockoutMinutes: 15 } },
  { template: 'admin-invitation', variables: { setPasswordUrl: 'http://localhost:3003/forgot-password' } },
];

describe('renderEmail', () => {
  it.each(emails)('writes $template in Spanish and in English, with its values', (content) => {
    const spanish = renderEmail({ content, locale: 'es' });
    const english = renderEmail({ content, locale: 'en' });
    const values = 'variables' in content ? Object.values(content.variables).map(String) : [];

    expect(spanish.subject).not.toBe(english.subject);
    for (const { subject, text, html } of [spanish, english]) {
      expect(subject).not.toContain(code);
      for (const value of values) {
        expect(text).toContain(value);
        expect(html).toContain(value);
      }
    }
  });
});
