'use client';

import type { AdminRole } from '@unblock/contracts/admin/admin-role';
import { History, House, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/cn';
import { listSections, panelSections } from '@/shared/constants/panelSections';
import { routes } from '@/shared/constants/routes';

const icons = { home: House, admins: Users, audit: History };

type PanelNavigationProps = {
  role: AdminRole;
};

/** Only the sections that the role includes. */
export function PanelNavigation({ role }: PanelNavigationProps) {
  const pathname = usePathname();
  const translate = useTranslations('panel');
  const links = [
    { key: 'home', href: routes.home() } as const,
    ...listSections(role).map((key) => ({ key, href: panelSections[key].href })),
  ];

  return (
    <nav aria-label={translate('navigation')} className="flex flex-wrap gap-1 lg:flex-col">
      {links.map(({ key, href }) => {
        const Icon = icons[key];
        const isCurrent = pathname === href;

        return (
          <Link
            key={key}
            href={href}
            aria-current={isCurrent ? 'page' : undefined}
            className={cn(
              'flex min-h-tap items-center gap-3 rounded-md px-3 font-semibold text-night-text hover:bg-white/8 hover:text-white',
              isCurrent && 'bg-brand text-white hover:bg-brand',
            )}
          >
            <Icon aria-hidden className="size-5" />
            {translate(key)}
          </Link>
        );
      })}
    </nav>
  );
}
