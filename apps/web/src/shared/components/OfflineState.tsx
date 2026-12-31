'use client';

import { RefreshCw } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { routes } from '@/shared/constants/routes';

import { FullPageState } from './FullPageState';

/** The service worker shows this screen in place of the page that did not load, at the same address. */
function openIntendedPage(): void {
  if (window.location.pathname === routes.offline()) {
    window.location.assign(routes.map());
  } else {
    window.location.reload();
  }
}

export function OfflineState() {
  const translate = useTranslations('common.offline');

  useEffect(() => {
    window.addEventListener('online', openIntendedPage);

    return () => {
      window.removeEventListener('online', openIntendedPage);
    };
  }, []);

  return (
    <FullPageState
      symbol={<Image src="/states/offline.svg" alt="" width={150} height={120} preload />}
      title={translate('title')}
      description={translate('description')}
      actions={
        <Button onClick={openIntendedPage}>
          <RefreshCw aria-hidden className="size-5" />
          {translate('retry')}
        </Button>
      }
      note={translate('note')}
    />
  );
}
