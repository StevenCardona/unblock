import { z } from 'zod';

const problemFieldSchema = z.object({
  path: z.string(),
  code: z.string(),
});

/** Body of every API error response. */
export const problemSchema = z.object({
  status: z.int().min(400).max(599),
  // A plain string: a released frontend must still read a code added later by the API
  code: z.string().regex(/^[a-z_]+\.[a-z_]+$/),
  fields: z.array(problemFieldSchema).optional(),
  meta: z.record(z.string(), z.unknown()).optional(),
  requestId: z.string().min(1),
});

export type Problem = z.infer<typeof problemSchema>;
