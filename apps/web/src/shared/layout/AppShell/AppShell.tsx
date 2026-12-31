import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { routes } from '@/shared/constants/routes';
import { mainContentId, SkipLink } from '@/shared/layout/SkipLink';
import { siteConfig } from '@/shared/seo/siteConfig';

import { MainNavigation } from './MainNavigation';

type AppShellProps = {
  /** Right side of the top bar: streak, gems, goal and the user menu */
  topBarEnd?: ReactNode;
  children: ReactNode;
};

/** Frame of the learner's screens: top bar, and a bottom bar on phones (D-63). */
export function AppShell({ topBarEnd, children }: AppShellProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <header className="sticky top-0 z-20 flex h-topbar items-center gap-6 bg-night px-4 lg:px-8">
        <Link href={routes.map()} className="inline-flex min-h-tap items-center">
          <Image src="/logo/wordmark-light.svg" alt={siteConfig.brand} width={126} height={36} preload />
        </Link>
        <MainNavigation placement="topBar" />
        <div className="ml-auto flex items-center gap-2">{topBarEnd}</div>
      </header>
      <main id={mainContentId} className="mx-auto w-full max-w-content flex-1 px-4 pt-6 pb-24 lg:px-8 lg:pt-8 lg:pb-8">
        {children}
      </main>
      <MainNavigation placement="bottomBar" />
    </div>
  );
}
