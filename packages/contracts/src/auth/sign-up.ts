import { z } from 'zod';

import { uiLanguageSchema } from '../profile/ui-language.ts';

/** Code of the 400 that answers a sign-up without every consent, or with an old version of a legal text. */
export const consentsRequiredCode = 'CONSENTS_REQUIRED';

/** What our sign-up adds to the `name`, `email` and `password` of Better Auth (KB 13 §2). */
export const signUpDetailsSchema = z.object({
  consents: z.object({
    /** Versions the person read and accepted. */
    termsVersion: z.string().min(1).max(40),
    privacyVersion: z.string().min(1).max(40),
    isAdult: z.literal(true),
  }),
  uiLanguage: uiLanguageSchema,
  /** IANA name that the browser reports. */
  timezone: z.string().max(64).refine(isTimezone),
});

export type SignUpDetails = z.infer<typeof signUpDetailsSchema>;

function isTimezone(timezone: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: timezone });

    return true;
  } catch {
    return false;
  }
}
