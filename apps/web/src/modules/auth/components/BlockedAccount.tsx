'use client';

import { LogOut } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { useSignOut } from '@/modules/auth/hooks/useSignOut';
import { FullPageState } from '@/shared/components/FullPageState';

export function BlockedAccount() {
  const translate = useTranslations('auth');
  const signOut = useSignOut();

  return (
    <main>
      <FullPageState
        symbol={<Image src="/states/lock.svg" alt="" width={150} height={120} />}
        title={translate('blocked.title')}
        description={translate('blocked.description')}
        actions={
          <Button
            disabled={signOut.isPending}
            onClick={() => {
              signOut.mutate();
            }}
          >
            <LogOut aria-hidden className="size-5" />
            {translate('userMenu.signOut')}
          </Button>
        }
      />
    </main>
  );
}
