import { z } from 'zod';

export const uiLanguageSchema = z.enum(['es', 'en']);

export type UiLanguage = z.infer<typeof uiLanguageSchema>;
