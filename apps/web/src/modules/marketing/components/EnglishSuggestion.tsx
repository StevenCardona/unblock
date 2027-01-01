'use client';

import { X } from 'lucide-react';
import Link from 'next/link';
import { useSyncExternalStore } from 'react';

import { buttonVariants } from '@/components/ui/button';
import { saveLocaleCookie } from '@/i18n/localeCookie';
import {
  isEnglishSuggestionDue,
  rememberEnglishSuggestionClosed,
  subscribeToEnglishSuggestion,
} from '@/modules/marketing/utils/englishSuggestionStorage';
import { buildPublicPath } from '@/shared/seo/buildPublicPath';

type EnglishSuggestionProps = {
  message: string;
  openLabel: string;
  closeLabel: string;
};

/** On the Spanish page, tells a browser set to English that the page exists in English. It never redirects. */
export function EnglishSuggestion({ message, openLabel, closeLabel }: EnglishSuggestionProps) {
  const isDue = useSyncExternalStore(subscribeToEnglishSuggestion, isEnglishSuggestionDue, () => false);

  if (!isDue) {
    return null;
  }

  return (
    <aside
      lang="en"
      className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-md items-center gap-2 rounded-lg border border-border bg-card py-2 pr-2 pl-4 shadow-raised"
    >
      <p className="flex-1 text-small">{message}</p>
      <Link
        href={buildPublicPath('en', '/')}
        className={buttonVariants({ variant: 'ghost', size: 'small' })}
        onClick={() => {
          saveLocaleCookie('en');
          rememberEnglishSuggestionClosed();
        }}
      >
        {openLabel}
      </Link>
      <button
        type="button"
        aria-label={closeLabel}
        className="inline-flex size-tap items-center justify-center rounded-md text-ink-soft hover:text-ink"
        onClick={rememberEnglishSuggestionClosed}
      >
        <X aria-hidden className="size-5" />
      </button>
    </aside>
  );
}
