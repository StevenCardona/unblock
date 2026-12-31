import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

import { routing } from '@/i18n/routing';
import { cn } from '@/lib/cn';
import { buildPublicPath } from '@/shared/seo/buildPublicPath';

export function LanguageSwitch() {
  const currentLocale = useLocale();
  const translate = useTranslations('common.language');

  return (
    <nav aria-label={translate('label')} className="flex gap-0.5 rounded-pill bg-white/10 px-1">
      {routing.locales.map((locale) => {
        const isCurrent = locale === currentLocale;

        return (
          <Link
            key={locale}
            href={buildPublicPath(locale, '/')}
            hrefLang={locale}
            lang={locale}
            aria-label={translate(locale)}
            aria-current={isCurrent ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-tap min-w-tap items-center justify-center rounded-pill text-small font-semibold uppercase',
              isCurrent ? 'bg-card text-ink' : 'text-night-text hover:bg-white/10',
            )}
          >
            {locale}
          </Link>
        );
      })}
    </nav>
  );
}
