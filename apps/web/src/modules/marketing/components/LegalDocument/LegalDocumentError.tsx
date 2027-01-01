import type { LegalDocumentKind } from '@unblock/contracts/privacy/legal-document';
import { useLocale, useTranslations } from 'next-intl';

import { buttonVariants } from '@/components/ui/button';
import { buildPublicPath } from '@/shared/seo/buildPublicPath';

type LegalDocumentErrorProps = {
  kind: LegalDocumentKind;
};

export function LegalDocumentError({ kind }: LegalDocumentErrorProps) {
  const locale = useLocale();
  const translate = useTranslations('marketing.legal.error');

  return (
    <div className="flex flex-col items-center gap-3 py-8 text-center">
      <h2 className="text-h2">{translate('title')}</h2>
      <p className="text-ink-soft">{translate('description')}</p>
      {/* A full page load asks the API again */}
      <a href={buildPublicPath(locale, `/${kind}`)} className={buttonVariants()}>
        {translate('retry')}
      </a>
    </div>
  );
}
