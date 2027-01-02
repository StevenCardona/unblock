import { z } from 'zod';

export const adminErrorCodeSchema = z.enum([
  'admin.not_found',
  'admin.email_taken',
  /** The panel must always have someone who can manage it. */
  'admin.last_super_admin',
]);

export type AdminErrorCode = z.infer<typeof adminErrorCodeSchema>;
