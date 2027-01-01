import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import type { ReactNode } from 'react';

import { brandName } from '@/shared/constants/brandName';
import { buildPublicPath } from '@/shared/seo/buildPublicPath';

type AuthSplitProps = {
  /** Left half, hidden on small screens: nothing needed to finish goes here */
  aside: ReactNode;
  children: ReactNode;
};

/** Frame of the sign-up and sign-in forms. */
export function AuthSplit({ aside, children }: AuthSplitProps) {
  const homePath = buildPublicPath(useLocale(), '/');

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col justify-between gap-8 bg-gradient-hero p-12 text-night-text max-lg:hidden">
        <Link href={homePath} className="inline-flex min-h-tap items-center self-start">
          <Image src="/logo/wordmark-light.svg" alt={brandName} width={160} height={46} preload />
        </Link>
        {aside}
      </div>
      <main className="flex justify-center px-6 py-12 lg:items-center">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <Link
            href={homePath}
            className="inline-flex min-h-tap items-center gap-2 self-start font-display text-h3 font-bold lg:hidden"
          >
            <Image src="/logo/mark.svg" alt="" width={32} height={32} />
            {brandName}
          </Link>
          {children}
        </div>
      </main>
    </div>
  );
}
