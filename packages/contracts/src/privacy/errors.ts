import { z } from 'zod';

export const privacyErrorCodeSchema = z.enum(['legal_document.not_found']);

export type PrivacyErrorCode = z.infer<typeof privacyErrorCodeSchema>;
