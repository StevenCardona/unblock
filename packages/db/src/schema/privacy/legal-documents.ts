import { pgEnum, pgTable, text, timestamp, unique } from 'drizzle-orm/pg-core';

import { primaryId } from '../primary-id.ts';

export const legalDocumentKind = pgEnum('legal_document_kind', ['terms', 'privacy']);

/** Every version of the legal texts. The current one is the last published; a published version is never edited. */
export const legalDocuments = pgTable(
  'legal_documents',
  {
    id: primaryId(),
    kind: legalDocumentKind('kind').notNull(),
    version: text('version').notNull(),
    bodyEs: text('body_es').notNull(),
    bodyEn: text('body_en').notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique('legal_documents_kind_version_unique').on(table.kind, table.version)],
);

export type LegalDocument = typeof legalDocuments.$inferSelect;
export type NewLegalDocument = typeof legalDocuments.$inferInsert;
