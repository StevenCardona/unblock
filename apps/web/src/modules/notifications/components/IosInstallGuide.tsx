import { Share, SquarePlus } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { brandName } from '@/shared/constants/brandName';

/** The three steps to install from Safari, where the web cannot open an install dialog. */
export function IosInstallGuide() {
  const translate = useTranslations('notifications.iosInstall');

  const steps = [
    { key: 'share', symbol: <Share aria-hidden className="size-6 text-brand-text" /> },
    { key: 'add', symbol: <SquarePlus aria-hidden className="size-6 text-brand-text" /> },
    { key: 'open', symbol: <Image src="/logo/mark.svg" alt="" width={28} height={28} /> },
  ] as const;

  return (
    <ol className="grid w-full gap-3 sm:grid-cols-3">
      {steps.map(({ key, symbol }, index) => (
        <li key={key} className="flex items-center gap-3 rounded-md border border-border p-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-brand-tint">{symbol}</span>
          <div className="text-small">
            <p className="font-bold">
              {index + 1}. {translate(`${key}.title`, { brand: brandName })}
            </p>
            <p className="text-ink-soft">{translate(`${key}.description`)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
