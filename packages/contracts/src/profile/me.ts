import { z } from 'zod';

import { uiLanguageSchema } from './ui-language.ts';

/** Who is signed in and where they are in the journey. */
export const meSchema = z.object({
  user: z.object({
    id: z.uuid(),
    email: z.email(),
    name: z.string(),
    role: z.enum(['user', 'super_admin', 'content_editor', 'support', 'analyst']),
  }),
  profile: z.object({
    displayName: z.string().nullable(),
    uiLanguage: uiLanguageSchema,
    onboardingCompleted: z.boolean(),
    placementCompleted: z.boolean(),
    accountStatus: z.enum(['active', 'blocked', 'deletion_pending']),
  }),
});

export type Me = z.infer<typeof meSchema>;
