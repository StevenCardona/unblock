import type { LegalDocumentKind, LegalDocumentResponse } from '@unblock/contracts/privacy/legal-document';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import { connection } from 'next/server';
import Markdown from 'react-markdown';

import { getCachedLegalDocument } from '@/modules/marketing/utils/getCachedLegalDocument';

import { LegalDocumentError } from './LegalDocumentError';

type LegalDocumentBodyProps = {
  kind: LegalDocumentKind;
};

export async function LegalDocumentBody({ kind }: LegalDocumentBodyProps) {
  // Waits for a visit: the build runs without the API
  await connection();

  let legalDocument: LegalDocumentResponse;

  try {
    legalDocument = await getCachedLegalDocument(kind);
  } catch {
    return <LegalDocumentError kind={kind} />;
  }

  const [locale, translate, format] = await Promise.all([
    getLocale(),
    getTranslations('marketing.legal'),
    getFormatter(),
  ]);

  return (
    <>
      <p className="mb-6 inline-flex rounded-pill bg-sunken px-3 py-1 text-micro font-bold text-ink-soft">
        {translate('version', {
          version: legalDocument.version,
          date: format.dateTime(new Date(legalDocument.publishedAt), { dateStyle: 'long' }),
        })}
      </p>
      <div className="flex flex-col gap-3 [&_a]:font-semibold [&_a]:text-brand-text [&_a]:underline [&_h2]:mt-6 [&_h2]:text-h2 [&_h3]:mt-4 [&_h3]:text-h3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6">
        {/* The page already has the title. Markdown never renders the HTML that a text may carry (security.md §2) */}
        <Markdown disallowedElements={['h1', 'img']}>
          {locale === 'es' ? legalDocument.bodyEs : legalDocument.bodyEn}
        </Markdown>
      </div>
    </>
  );
}
