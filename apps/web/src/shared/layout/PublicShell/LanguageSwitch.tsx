'use client';

import Link from 'next/link';
import { useSelectedLayoutSegments } from 'next/navigation';

import { saveLocaleCookie } from '@/i18n/localeCookie';
import { routing, type AppLocale } from '@/i18n/routing';
import { cn } from '@/lib/cn';
import { buildPublicPath } from '@/shared/seo/buildPublicPath';

type LanguageSwitchProps = {
  currentLocale: AppLocale;
  label: string;
  languageNames: Record<AppLocale, string>;
};

/** Opens the same page in the other language and keeps the choice for the sign-up. */
export function LanguageSwitch({ currentLocale, label, languageNames }: LanguageSwitchProps) {
  const currentPath = `/${useSelectedLayoutSegments().join('/')}`;

  return (
    <nav aria-label={label} className="flex gap-0.5 rounded-pill bg-white/10 px-1">
      {routing.locales.map((locale) => {
        const isCurrent = locale === currentLocale;

        return (
          <Link
            key={locale}
            href={buildPublicPath(locale, currentPath)}
            hrefLang={locale}
            lang={locale}
            aria-label={languageNames[locale]}
            aria-current={isCurrent ? 'page' : undefined}
            onClick={() => {
              saveLocaleCookie(locale);
            }}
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
