import { Resend } from 'resend';

import type { Env } from '@/env';

import type { Email, RenderedEmail } from './email.ts';
import { renderEmail } from './render-email.ts';

export type EmailSender = { send: (email: Email) => Promise<void> };

type DeliverEmail = (to: string, email: RenderedEmail) => Promise<void>;

/** `console` prints every email, codes included, and is refused in production; `resend` delivers it. */
export function createEmailSender(env: Env): EmailSender {
  const deliver = env.EMAIL_TRANSPORT === 'resend' ? deliverWithResend(env.RESEND_API_KEY, env.EMAIL_FROM) : printEmail;

  return {
    send: (email) => deliver(email.to, renderEmail(email)),
  };
}

function printEmail(to: string, { subject, text }: RenderedEmail): Promise<void> {
  process.stdout.write(`\n--- Email to ${to}\n${subject}\n\n${text}\n---\n\n`);

  return Promise.resolve();
}

function deliverWithResend(apiKey: string, from: string): DeliverEmail {
  const resend = new Resend(apiKey);

  return async (to, email) => {
    const { error } = await resend.emails.send({ from, to, ...email });

    if (error) {
      // The message of Resend can repeat the address, so only its code reaches the logs
      throw new Error(`Resend refused an email: ${error.name}`);
    }
  };
}
