'use client';

import { LogOut, Smile } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { DropdownMenu } from 'radix-ui';

import { useSignOut } from '@/modules/auth/hooks/useSignOut';
import { useMe } from '@/modules/profile/hooks/useMe';
import { routes } from '@/shared/constants/routes';

const itemStyles =
  'flex min-h-tap cursor-pointer items-center gap-3 rounded-md px-3 font-semibold outline-none data-highlighted:bg-brand-tint data-highlighted:text-brand-text';

/** Menu of the top bar. Profile, store and settings join it with their specs. */
export function UserMenu() {
  const translate = useTranslations('auth.userMenu');
  const { user, profile } = useMe();
  const signOut = useSignOut();
  const name = profile.displayName ?? user.name;

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={translate('label')}
        className="inline-flex size-tap items-center justify-center rounded-pill bg-brand-tint font-display font-bold text-brand-text uppercase"
      >
        {(name || user.email).charAt(0)}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-40 w-64 rounded-lg border border-border bg-card p-2 text-ink shadow-raised"
        >
          <DropdownMenu.Label className="px-3 py-2">
            {name && <span className="block font-bold">{name}</span>}
            <span className="block truncate text-small text-ink-soft">{user.email}</span>
          </DropdownMenu.Label>
          <DropdownMenu.Separator className="m-2 border-t border-border" />
          <DropdownMenu.Item asChild className={itemStyles}>
            <Link href={routes.avatar()}>
              <Smile aria-hidden className="size-5" />
              {translate('avatar')}
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            disabled={signOut.isPending}
            onSelect={() => {
              signOut.mutate();
            }}
            className={itemStyles}
          >
            <LogOut aria-hidden className="size-5" />
            {translate('signOut')}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
