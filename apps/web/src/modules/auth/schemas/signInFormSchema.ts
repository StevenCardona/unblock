import { z } from 'zod';

import { emailField } from './accountFields';

export const signInFormSchema = z.object({
  email: emailField,
  password: z.string().min(1, { error: 'passwordRequired' }),
});

export type SignInFormValues = z.infer<typeof signInFormSchema>;
