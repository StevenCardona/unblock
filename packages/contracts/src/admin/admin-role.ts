import { z } from 'zod';

/** What a team member may do in the panel (KB 11 §1). */
export const adminRoleSchema = z.enum(['super_admin', 'content_editor', 'support', 'analyst']);

export type AdminRole = z.infer<typeof adminRoleSchema>;
