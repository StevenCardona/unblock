import enMessages from '@messages/en.json';
import esMessages from '@messages/es.json';
import { createTranslator } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';

import { generateMetadata as generatePrivacyMetadata } from '../privacy/page';
import { generateMetadata as generateTermsMetadata } from './page';

const request = vi.hoisted((): { locale: 'es' | 'en' } => ({ locale: 'es' }));

// These modules only work inside a Next.js request
vi.mock('@/i18n/getPublicLocale', () => ({ getPublicLocale: () => Promise.resolve(request.locale) }));
vi.mock('@/modules/marketing/components/LegalDocument/LegalPage', () => ({ LegalPage: () => null }));
vi.mock('next-intl/server', () => ({
  getTranslations: ({ locale }: { locale: 'es' | 'en' }) =>
    Promise.resolve(createTranslator({ locale, messages: { es: esMessages, en: enMessages }[locale] })),
}));

describe('legal pages metadata', () => {
  it.each([
    {
      locale: 'es',
      path: '/terms',
      generateMetadata: generateTermsMetadata,
      title: 'Términos y condiciones · Unblock',
    },
    { locale: 'en', path: '/terms', generateMetadata: generateTermsMetadata, title: 'Terms and conditions · Unblock' },
    {
      locale: 'es',
      path: '/privacy',
      generateMetadata: generatePrivacyMetadata,
      title: 'Política de tratamiento de datos · Unblock',
    },
    { locale: 'en', path: '/privacy', generateMetadata: generatePrivacyMetadata, title: 'Privacy policy · Unblock' },
  ] as const)('describes $path in $locale and links both languages', async (page) => {
    request.locale = page.locale;

    const metadata = await page.generateMetadata();

    const addresses = { es: `http://localhost:3002${page.path}`, en: `http://localhost:3002/en${page.path}` };
    expect(metadata).toMatchObject({
      title: page.title,
      alternates: { canonical: addresses[page.locale], languages: { ...addresses, 'x-default': addresses.es } },
      robots: { index: true, follow: true },
    });
    expect(metadata.description?.length).toBeGreaterThanOrEqual(140);
    expect(metadata.description?.length).toBeLessThanOrEqual(160);
  });
});
