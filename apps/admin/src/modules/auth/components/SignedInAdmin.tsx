'use client';

import { LogOut } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { useAdminMe } from '@/modules/auth/hooks/useAdminMe';
import { useSignOut } from '@/modules/auth/hooks/useSignOut';
import { Badge } from '@/shared/components/Badge';

/** Who is using the panel, with what role, and the way out. */
export function SignedInAdmin() {
  const translate = useTranslations();
  const { name, role } = useAdminMe();
  const signOut = useSignOut();

  return (
    <>
      <span className="truncate font-semibold">{name}</span>
      <Badge tone="brand">{translate(`common.roles.${role}`)}</Badge>
      <Button
        variant="ghost"
        size="small"
        disabled={signOut.isPending}
        onClick={() => {
          signOut.mutate();
        }}
      >
        <LogOut aria-hidden className="size-4" />
        {translate('panel.signOut')}
      </Button>
    </>
  );
}
