import type { AdminRole } from '@unblock/contracts/admin/admin-role';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Badge } from '@/shared/components/Badge';
import { brandName } from '@/shared/constants/brandName';
import { mainContentId, SkipLink } from '@/shared/layout/SkipLink';

import { PanelNavigation } from './PanelNavigation';

type PanelShellProps = {
  role: AdminRole;
  /** Right side of the top bar: who is signed in */
  topBarEnd: ReactNode;
  children: ReactNode;
};

/** Frame of every page of the panel: sections on the left, who you are at the top. */
export function PanelShell({ role, topBarEnd, children }: PanelShellProps) {
  const translate = useTranslations('panel');

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[var(--spacing-sidebar)_minmax(0,1fr)]">
      <SkipLink />
      <div className="bg-gradient-night flex flex-col gap-5 px-4 py-5 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
        <div className="flex items-center gap-2 px-2 font-display text-h3 font-bold text-white">
          <Image src="/logo/mark.svg" alt="" width={34} height={34} />
          {brandName}
          <Badge tone="night">{translate('badge')}</Badge>
        </div>
        <PanelNavigation role={role} />
      </div>
      <div className="flex min-w-0 flex-col">
        <header className="flex min-h-topbar flex-wrap items-center justify-end gap-3 border-b border-border bg-card px-4 py-2 lg:px-6">
          {topBarEnd}
        </header>
        <main id={mainContentId} className="mx-auto w-full max-w-content flex-1 px-4 py-6 lg:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
