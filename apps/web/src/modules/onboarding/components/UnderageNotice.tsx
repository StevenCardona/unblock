import { LogOut, Smile } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { IconBadge } from '@/modules/auth/components/IconBadge';
import { useSignOut } from '@/modules/auth/hooks/useSignOut';
import { FullPageState } from '@/shared/components/FullPageState';

/** KB 02 §7: the account is already blocked when this appears. */
export function UnderageNotice() {
  const translate = useTranslations('onboarding.underage');
  const signOut = useSignOut();

  return (
    <main>
      <FullPageState
        symbol={<IconBadge Icon={Smile} />}
        title={translate('title')}
        description={translate('description')}
        actions={
          <Button
            variant="secondary"
            disabled={signOut.isPending}
            onClick={() => {
              signOut.mutate();
            }}
          >
            <LogOut aria-hidden className="size-5" />
            {translate('leave')}
          </Button>
        }
      />
    </main>
  );
}
