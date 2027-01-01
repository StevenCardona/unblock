import { z } from 'zod';

import { adminRoleSchema } from './admin-role.ts';

/** The team member who is using the panel. */
export const adminMeSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.email(),
  role: adminRoleSchema,
});

export type AdminMe = z.infer<typeof adminMeSchema>;

export const adminAccountSchema = adminMeSchema.extend({
  isActive: z.boolean(),
  /** False until the first sign-in, when the authenticator app is set up. */
  hasAuthenticator: z.boolean(),
  lastSignInAt: z.iso.datetime().nullable(),
});

export type AdminAccount = z.infer<typeof adminAccountSchema>;

export const adminAccountsSchema = z.object({ items: z.array(adminAccountSchema) });

export type AdminAccountsResponse = z.infer<typeof adminAccountsSchema>;

export const createAdminSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().max(254).toLowerCase(),
  role: adminRoleSchema,
});

export type CreateAdminRequest = z.infer<typeof createAdminSchema>;

export const adminParamsSchema = z.object({ adminId: z.uuid() });

export const updateAdminSchema = z
  .object({ role: adminRoleSchema.optional(), isActive: z.boolean().optional() })
  .refine(({ role, isActive }) => role !== undefined || isActive !== undefined);

export type UpdateAdminRequest = z.infer<typeof updateAdminSchema>;
