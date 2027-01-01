import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { routes } from '@/shared/constants/routes';
import { mainContentId, SkipLink } from '@/shared/layout/SkipLink';
import { buildPublicPath } from '@/shared/seo/buildPublicPath';
import { siteConfig } from '@/shared/seo/siteConfig';

import { LanguageSwitch } from './LanguageSwitch';
import { VisitorLanguage } from './VisitorLanguage';

type PublicShellProps = {
  children: ReactNode;
};

/** Header and footer of the public pages. */
export function PublicShell({ children }: PublicShellProps) {
  const locale = useLocale();
  const translate = useTranslations('marketing');
  const translateLanguage = useTranslations('common.language');

  return (
    <>
      <SkipLink />
      <VisitorLanguage locale={locale} />
      <header className="sticky top-0 z-20 flex items-center justify-between gap-4 bg-night px-4 py-3 md:px-8">
        <Link href={buildPublicPath(locale, '/')} className="inline-flex min-h-tap items-center">
          <Image src="/logo/wordmark-light.svg" alt={siteConfig.brand} width={150} height={43} preload />
        </Link>
        <div className="flex items-center gap-3">
          <LanguageSwitch
            currentLocale={locale}
            label={translateLanguage('label')}
            languageNames={{ es: translateLanguage('es'), en: translateLanguage('en') }}
          />
          <Link
            href={routes.signIn()}
            className={cn(buttonVariants({ variant: 'onNight', size: 'small' }), 'max-sm:hidden')}
          >
            {translate('header.signIn')}
          </Link>
        </div>
      </header>
      <main id={mainContentId}>{children}</main>
      <footer className="bg-night-deep px-4 py-12 text-small text-night-muted md:px-8">
        <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p className="flex items-center gap-3">
            <Image src="/logo/mark.svg" alt="" width={28} height={28} />
            {translate('footer.copyright', { brand: siteConfig.brand })}
          </p>
          <nav aria-label={translate('footer.legal')} className="flex gap-6">
            {(['terms', 'privacy'] as const).map((kind) => (
              <Link
                key={kind}
                href={buildPublicPath(locale, `/${kind}`)}
                className="inline-flex min-h-tap items-center text-night-text underline"
              >
                {translate(`footer.${kind}`)}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </>
  );
}
