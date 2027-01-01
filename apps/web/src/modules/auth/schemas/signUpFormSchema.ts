import { z } from 'zod';

import { emailField, isPasswordConfirmed, newPasswordFields, passwordConfirmationIssue } from './accountFields';

const isAccepted = (value: boolean): boolean => value;

export const signUpFormSchema = z
  .object({
    email: emailField,
    ...newPasswordFields,
    acceptsTerms: z.boolean().refine(isAccepted, { error: 'termsRequired' }),
    acceptsPrivacy: z.boolean().refine(isAccepted, { error: 'privacyRequired' }),
    isAdult: z.boolean().refine(isAccepted, { error: 'adultRequired' }),
  })
  .refine(isPasswordConfirmed, passwordConfirmationIssue);

export type SignUpFormValues = z.infer<typeof signUpFormSchema>;
