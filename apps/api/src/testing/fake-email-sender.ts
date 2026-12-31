import type { Email } from '@/infrastructure/email/email';
import type { EmailSender } from '@/infrastructure/email/email-sender';

/** Keeps every email instead of sending it, so a test can read its code. */
export class FakeEmailSender implements EmailSender {
  readonly sentEmails: Email[] = [];

  readonly send = (email: Email): Promise<void> => {
    this.sentEmails.push(email);

    return Promise.resolve();
  };
}
