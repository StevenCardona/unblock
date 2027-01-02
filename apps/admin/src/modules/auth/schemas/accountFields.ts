import { z } from 'zod';

/** The messages are keys of `auth.validation`. The API has the last word on every rule. */
export const emailField = z.email({ error: 'emailInvalid' });

/** KB 02 §2.2. The API reads its own value from `app_settings`. */
export const passwordMinLength = 10;

export const newPasswordFields = {
  password: z.string().min(passwordMinLength, { error: 'passwordTooShort' }).max(128, { error: 'passwordTooLong' }),
  passwordConfirmation: z.string(),
};

type NewPassword = { password: string; passwordConfirmation: string };

/** For `refine`: runs even when another field is wrong, so every mistake shows at once. */
export const isPasswordConfirmed = (values: NewPassword): boolean => values.password === values.passwordConfirmation;

export const passwordConfirmationIssue = {
  path: ['passwordConfirmation'],
  error: 'passwordMismatch',
  when: () => true,
};
