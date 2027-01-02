'use client';

import './globals.css';

import { common } from '@messages/es.json';
import { NextIntlClientProvider } from 'next-intl';

import { ErrorState, type ErrorStateProps } from '@/shared/components/ErrorState';
import { fontVariables } from '@/shared/layout/fonts';

/** Last resort when the root layout fails: there is no provider left, so it brings its own texts. */
export default function GlobalError({ error, retry }: ErrorStateProps) {
  return (
    <html lang="es" className={fontVariables}>
      <body>
        <NextIntlClientProvider locale="es" messages={{ common }}>
          <main>
            <ErrorState error={error} retry={retry} />
          </main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
