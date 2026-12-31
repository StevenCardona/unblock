import '../globals.css';

import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';

import { routing } from '@/i18n/routing';
import { fontVariables } from '@/shared/layout/fonts';
import { PublicShell } from '@/shared/layout/PublicShell/PublicShell';
import { siteConfig } from '@/shared/seo/siteConfig';

// Turns the address of the link preview image into an absolute one
export const metadata: Metadata = { metadataBase: siteConfig.url };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function PublicLayout({ children }: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <PublicShell>{children}</PublicShell>
      </body>
    </html>
  );
}
