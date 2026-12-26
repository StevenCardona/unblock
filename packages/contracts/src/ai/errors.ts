import { z } from 'zod';

export const aiErrorCodeSchema = z.enum(['ai.unavailable', 'ai.limit_reached']);

export type AiErrorCode = z.infer<typeof aiErrorCodeSchema>;
