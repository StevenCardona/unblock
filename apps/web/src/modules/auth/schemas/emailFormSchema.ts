import { z } from 'zod';

import { emailField } from './accountFields';

export const emailFormSchema = z.object({ email: emailField });

export type EmailFormValues = z.infer<typeof emailFormSchema>;
