'use client';

import './globals.css';

import { common as enCommon } from '@messages/en.json';
import { common as esCommon } from '@messages/es.json';
import { NextIntlClientProvider } from 'next-intl';

import { ErrorState, type ErrorStateProps } from '@/shared/components/ErrorState';
import { fontVariables } from '@/shared/layout/fonts';

/** Last resort when a root layout fails: there is no provider left, so it brings its own texts. */
export default function GlobalError({ error, retry }: ErrorStateProps) {
  const isEnglish = typeof document !== 'undefined' && document.documentElement.lang === 'en';
  const locale = isEnglish ? 'en' : 'es';
  const messages = { common: isEnglish ? enCommon : esCommon };

  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <main>
            <ErrorState error={error} retry={retry} />
          </main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
