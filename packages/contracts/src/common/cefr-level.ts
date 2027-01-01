import { z } from 'zod';

/** From lowest to highest. */
export const cefrLevelSchema = z.enum(['A1', 'A2', 'B1', 'B2', 'C1']);

export type CefrLevel = z.infer<typeof cefrLevelSchema>;
