import type { Metadata } from 'next';
import type { MessageKeys, Messages, NestedKeyOf } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import type { AppLocale } from '@/i18n/routing';

import { buildLanguageAlternates } from './buildLanguageAlternates';
import { siteConfig } from './siteConfig';

type MessageKey = MessageKeys<Messages, NestedKeyOf<Messages>>;

type PublicPage = {
  indexable?: true;
  locale: AppLocale;
  titleKey: MessageKey;
  descriptionKey: MessageKey;
  /** Without the locale prefix: `/`, `/terms` */
  path: string;
};

type PrivatePage = {
  indexable: false;
  titleKey: MessageKey;
  titleValues?: Record<string, string>;
  /** Crawlers may leave through its links: only the sign-up and sign-in pages */
  followLinks?: true;
};

/** The only builder of page metadata (seo.md §3). */
export async function buildMetadata(page: PublicPage | PrivatePage): Promise<Metadata> {
  if (page.indexable === false) {
    const translate = await getTranslations();

    const title = buildTitle(translate(page.titleKey, page.titleValues));

    return { title, robots: { index: false, follow: page.followLinks ?? false } };
  }

  const translate = await getTranslations({ locale: page.locale });
  const title = buildTitle(translate(page.titleKey));
  const description = translate(page.descriptionKey);
  const languages = buildLanguageAlternates(page.path);
  const canonical = languages[page.locale] ?? siteConfig.url.href;

  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      type: 'website',
      siteName: siteConfig.brand,
      title,
      description,
      url: canonical,
      locale: page.locale,
    },
    twitter: { card: 'summary_large_image', title, description },
    robots: { index: true, follow: true },
  };
}

function buildTitle(pageTitle: string): string {
  return `${pageTitle} · ${siteConfig.brand}`;
}
