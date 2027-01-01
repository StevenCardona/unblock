import { z } from 'zod';

export const curriculumErrorCodeSchema = z.enum(['curriculum.world_not_found']);

export type CurriculumErrorCode = z.infer<typeof curriculumErrorCodeSchema>;
