import { z } from 'zod';

export const legalDocumentKindSchema = z.enum(['terms', 'privacy']);

export type LegalDocumentKind = z.infer<typeof legalDocumentKindSchema>;

export const legalDocumentParamsSchema = z.object({ kind: legalDocumentKindSchema });

/** The version in force of a legal text. The bodies are Markdown. */
export const legalDocumentSchema = z.object({
  kind: legalDocumentKindSchema,
  version: z.string(),
  bodyEs: z.string(),
  bodyEn: z.string(),
  publishedAt: z.iso.datetime(),
});

export type LegalDocumentResponse = z.infer<typeof legalDocumentSchema>;
