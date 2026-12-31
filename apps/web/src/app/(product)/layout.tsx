import '../globals.css';

import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale } from 'next-intl/server';

import { AppProviders } from '@/providers/AppProviders';
import { fontVariables } from '@/shared/layout/fonts';

// The language comes from the visitor's cookie, so these pages wait for the request (D-54)
export const instant = false;

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function ProductLayout({ children }: LayoutProps<'/'>) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <NextIntlClientProvider>
          <AppProviders>{children}</AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
