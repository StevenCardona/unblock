import './globals.css';

import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';

import { AppProviders } from '@/providers/AppProviders';
import { fontVariables } from '@/shared/layout/fonts';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es" className={fontVariables}>
      <body>
        <NextIntlClientProvider>
          <AppProviders>{children}</AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
