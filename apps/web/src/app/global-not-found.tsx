import './globals.css';

import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';

import { NotFoundState } from '@/shared/components/NotFoundState';
import { fontVariables } from '@/shared/layout/fonts';
import { buildMetadata } from '@/shared/seo/buildMetadata';

// The language comes from the visitor's cookie or browser, so this page waits for the request
export const instant = false;

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ titleKey: 'common.notFound.metaTitle', indexable: false });
}

/** Any URL without a page. It has no root layout, so it draws the whole document. */
export default async function GlobalNotFound() {
  const locale = await getLocale();

  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <main>
          <NotFoundState />
        </main>
      </body>
    </html>
  );
}
