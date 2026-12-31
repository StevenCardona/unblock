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

type PublicShellProps = {
  children: ReactNode;
};

/** Header and footer of the public pages. */
export function PublicShell({ children }: PublicShellProps) {
  const locale = useLocale();
  const translate = useTranslations('marketing');

  return (
    <>
      <SkipLink />
      <header className="sticky top-0 z-20 flex items-center justify-between gap-4 bg-night px-4 py-3 md:px-8">
        <Link href={buildPublicPath(locale, '/')} className="inline-flex min-h-tap items-center">
          <Image src="/logo/wordmark-light.svg" alt={siteConfig.brand} width={150} height={43} preload />
        </Link>
        <div className="flex items-center gap-3">
          <LanguageSwitch />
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
        <div className="mx-auto flex max-w-content items-center gap-3">
          <Image src="/logo/mark.svg" alt="" width={28} height={28} />
          {translate('footer.copyright', { brand: siteConfig.brand })}
        </div>
      </footer>
    </>
  );
}
