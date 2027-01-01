'use client';

import { useEffect } from 'react';

import { hasLocaleCookie, saveLocaleCookie } from '@/i18n/localeCookie';
import type { AppLocale } from '@/i18n/routing';

type VisitorLanguageProps = {
  locale: AppLocale;
};

/**
 * Keeps the language of the first public page for the sign-up, which has none in its URL. Without it, someone who reads
 * the Spanish page in a browser set to English would sign up in English.
 */
export function VisitorLanguage({ locale }: VisitorLanguageProps) {
  useEffect(() => {
    if (!hasLocaleCookie()) {
      saveLocaleCookie(locale);
    }
  }, [locale]);

  return null;
}
