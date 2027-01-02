import { z } from 'zod';

import { isPasswordConfirmed, newPasswordFields, passwordConfirmationIssue } from './accountFields';

export const newPasswordFormSchema = z.object(newPasswordFields).refine(isPasswordConfirmed, passwordConfirmationIssue);

export type NewPasswordFormValues = z.infer<typeof newPasswordFormSchema>;
