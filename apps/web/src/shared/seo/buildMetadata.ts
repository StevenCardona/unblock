import type { Metadata } from 'next';
import type { MessageKeys, Messages, NestedKeyOf } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import type { AppLocale } from '@/i18n/routing';

import { buildLanguageAlternates } from './buildLanguageAlternates';
import { siteConfig } from './siteConfig';

type MessageKey = MessageKeys<Messages, NestedKeyOf<Messages>>;

type PublicPageSeo = {
  locale: AppLocale;
  titleKey: MessageKey;
  descriptionKey: MessageKey;
  /** Without the locale prefix: `/`, `/terms` */
  path: string;
};

/** Metadata of an indexable page (seo.md §3). */
export async function buildPublicMetadata(page: PublicPageSeo): Promise<Metadata> {
  const translate = await getTranslations({ locale: page.locale });
  const title = `${translate(page.titleKey)} · ${siteConfig.brand}`;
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

/** Metadata of a page that search engines must not show. */
export async function buildPrivateMetadata(titleKey: MessageKey): Promise<Metadata> {
  const translate = await getTranslations();

  return {
    title: `${translate(titleKey)} · ${siteConfig.brand}`,
    robots: { index: false, follow: false },
  };
}
