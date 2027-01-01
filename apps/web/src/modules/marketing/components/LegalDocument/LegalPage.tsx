import type { LegalDocumentKind } from '@unblock/contracts/privacy/legal-document';
import { useTranslations } from 'next-intl';
import { Suspense } from 'react';

import { LegalDocumentBody } from './LegalDocumentBody';
import { LegalDocumentSkeleton } from './LegalDocumentSkeleton';
import { LegalStructuredData } from './LegalStructuredData';

type LegalPageProps = {
  kind: LegalDocumentKind;
};

/** Terms or privacy policy, with the text in force in the API. */
export function LegalPage({ kind }: LegalPageProps) {
  const translate = useTranslations('marketing.legal');

  return (
    <>
      <header className="bg-gradient-hero px-4 py-12 text-night-text md:px-8">
        <div className="mx-auto max-w-reading">
          <h1 className="text-h1 text-white">{translate(`${kind}.title`)}</h1>
          <p className="mt-2">{translate(`${kind}.summary`)}</p>
        </div>
      </header>
      <div className="min-h-[50dvh] px-4 py-12 md:px-8">
        <article className="mx-auto max-w-reading">
          <Suspense fallback={<LegalDocumentSkeleton />}>
            <LegalDocumentBody kind={kind} />
          </Suspense>
        </article>
      </div>
      <LegalStructuredData kind={kind} />
    </>
  );
}
