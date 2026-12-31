import enMessages from '@messages/en.json';
import esMessages from '@messages/es.json';
import { createTranslator } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';

import { generateMetadata } from './page';

const request = vi.hoisted((): { locale: 'es' | 'en' } => ({ locale: 'es' }));

// Both modules only work inside a Next.js request
vi.mock('@/i18n/getPublicLocale', () => ({ getPublicLocale: () => Promise.resolve(request.locale) }));
vi.mock('next-intl/server', () => ({
  getTranslations: ({ locale }: { locale: 'es' | 'en' }) =>
    Promise.resolve(createTranslator({ locale, messages: { es: esMessages, en: enMessages }[locale] })),
}));

describe('welcome page metadata', () => {
  it.each([
    { locale: 'es', title: 'Inglés para gente de tecnología · Unblock', canonical: 'http://localhost:3002/' },
    { locale: 'en', title: 'English for tech people · Unblock', canonical: 'http://localhost:3002/en' },
  ] as const)('describes the page in $locale and links both languages', async ({ locale, title, canonical }) => {
    request.locale = locale;

    const metadata = await generateMetadata();

    expect(metadata).toMatchObject({
      title,
      alternates: {
        canonical,
        languages: {
          es: 'http://localhost:3002/',
          en: 'http://localhost:3002/en',
          'x-default': 'http://localhost:3002/',
        },
      },
      openGraph: { title, url: canonical },
      robots: { index: true, follow: true },
    });
  });

  it.each(['es', 'en'] as const)('keeps the lengths search engines show in %s', async (locale) => {
    request.locale = locale;

    const metadata = await generateMetadata();

    expect((metadata.title as string).length).toBeLessThanOrEqual(60);
    expect(metadata.description?.length).toBeGreaterThanOrEqual(140);
    expect(metadata.description?.length).toBeLessThanOrEqual(160);
  });
});
