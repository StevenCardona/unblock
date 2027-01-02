import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Badge } from '@/shared/components/Badge';
import { brandName } from '@/shared/constants/brandName';

type AuthCardProps = {
  /** Progress of the steps, above the title */
  symbol?: ReactNode;
  title: string;
  children: ReactNode;
};

/** Frame of every screen before the panel. */
export function AuthCard({ symbol, title, children }: AuthCardProps) {
  const translate = useTranslations('panel');

  return (
    <main className="bg-gradient-night flex min-h-dvh items-center justify-center px-4 py-8">
      <div className="flex w-full max-w-120 flex-col gap-4 rounded-lg bg-card px-4 py-8 shadow-modal sm:px-8">
        <div className="flex items-center gap-2 font-display text-h3 font-bold">
          <Image src="/logo/mark.svg" alt="" width={36} height={36} />
          {brandName}
          <Badge tone="brand">{translate('badge')}</Badge>
        </div>
        {symbol}
        <h1 className="text-h2">{title}</h1>
        {children}
      </div>
    </main>
  );
}
