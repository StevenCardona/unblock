'use client';

import { BookOpen, Map } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/cn';
import { routes } from '@/shared/constants/routes';

const sections = [
  { labelKey: 'map', href: routes.map(), Icon: Map },
  { labelKey: 'study', href: routes.study(), Icon: BookOpen },
] as const;

const placements = {
  topBar: {
    list: 'flex items-center gap-1 max-lg:hidden',
    link: 'min-h-tap gap-2 rounded-pill px-4 text-night-text hover:bg-white/8 hover:text-white',
    currentLink: 'bg-brand text-white hover:bg-brand',
  },
  bottomBar: {
    list: 'fixed inset-x-0 bottom-0 z-30 grid h-bottom-nav grid-cols-2 border-t border-border bg-card px-3 py-1.5 lg:hidden',
    link: 'flex-col justify-center gap-0.5 rounded-md text-micro text-ink-soft',
    currentLink: 'bg-brand-tint text-brand-text',
  },
};

type MainNavigationProps = {
  placement: keyof typeof placements;
};

/** The two sections of the app: in the top bar on a computer, at the bottom on a phone. */
export function MainNavigation({ placement }: MainNavigationProps) {
  const pathname = usePathname();
  const translate = useTranslations('common.navigation');
  const styles = placements[placement];

  return (
    <nav aria-label={translate('label')} className={styles.list}>
      {sections.map(({ labelKey, href, Icon }) => {
        const isCurrent = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            aria-current={isCurrent ? 'page' : undefined}
            className={cn('flex items-center font-semibold', styles.link, isCurrent && styles.currentLink)}
          >
            <Icon aria-hidden className="size-5" />
            {translate(labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}
