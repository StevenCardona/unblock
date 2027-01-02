import { z } from 'zod';

const auditValuesSchema = z.record(z.string(), z.unknown());

/** One change made from the panel: who, what, when and the values before and after (KB 11 §1). */
export const auditEntrySchema = z.object({
  id: z.uuid(),
  createdAt: z.iso.datetime(),
  /** Null when a script made the change. */
  actorName: z.string().nullable(),
  /** For example `admin.created`. */
  action: z.string(),
  entity: z.string(),
  entityId: z.string(),
  before: auditValuesSchema.nullable(),
  after: auditValuesSchema.nullable(),
  reason: z.string().nullable(),
});

export type AuditEntry = z.infer<typeof auditEntrySchema>;

export const auditLogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  /** Only the changes of this team member. */
  actorId: z.uuid().optional(),
});

export type AuditLogQuery = z.infer<typeof auditLogQuerySchema>;

export const auditLogSchema = z.object({
  items: z.array(auditEntrySchema),
  page: z.int(),
  pageSize: z.int(),
  total: z.int(),
});

export type AuditLogResponse = z.infer<typeof auditLogSchema>;
