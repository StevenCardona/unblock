'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { useInstallSuggestion } from '@/modules/notifications/hooks/useInstallSuggestion';
import { brandName } from '@/shared/constants/brandName';

import { IosInstallGuide } from './IosInstallGuide';

/** Card that suggests installing the app: a button where the browser can do it, the steps on iPhone and iPad. */
export function InstallPrompt() {
  const { suggestion, dismiss } = useInstallSuggestion();
  const translate = useTranslations('notifications.install');

  if (suggestion === undefined) {
    return null;
  }

  return (
    <section
      aria-labelledby="install-title"
      className="mb-6 flex flex-wrap items-center gap-4 rounded-lg border border-border bg-card p-4 shadow-card"
    >
      <Image src="/logo/mark.svg" alt="" width={44} height={44} />
      <div className="min-w-60 flex-1">
        <h2 id="install-title" className="text-h3">
          {translate('title', { brand: brandName })}
        </h2>
        <p className="text-small text-ink-soft">{translate('description')}</p>
      </div>
      {suggestion.kind === 'ios' && <IosInstallGuide />}
      <div className="flex gap-2">
        <Button variant="ghost" size="small" onClick={dismiss}>
          {translate('dismiss')}
        </Button>
        {suggestion.kind === 'browser' && (
          <Button size="small" onClick={suggestion.install}>
            {translate('install')}
          </Button>
        )}
      </div>
    </section>
  );
}
