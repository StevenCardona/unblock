'use client';

import { RefreshCw } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { Button, buttonVariants } from '@/components/ui/button';
import { routes } from '@/shared/constants/routes';

import { FullPageState } from './FullPageState';

export type ErrorStateProps = {
  error: unknown;
  retry: () => void;
};

/** Next.js gives server errors a digest that matches the server log. */
function getSupportCode(error: unknown): string | undefined {
  const hasDigest = error instanceof Error && 'digest' in error && typeof error.digest === 'string';

  return hasDigest ? String(error.digest) : undefined;
}

export function ErrorState({ error, retry }: ErrorStateProps) {
  const translate = useTranslations('common.error');
  const supportCode = getSupportCode(error);

  return (
    <FullPageState
      symbol={<Image src="/states/error.svg" alt="" width={150} height={120} />}
      title={translate('title')}
      description={translate('description')}
      actions={
        <>
          <Button onClick={retry}>
            <RefreshCw aria-hidden className="size-5" />
            {translate('retry')}
          </Button>
          {/* A full page load: the error may have left the app in a broken state */}
          <a href={routes.home()} className={buttonVariants({ variant: 'secondary' })}>
            {translate('goToHome')}
          </a>
        </>
      }
      note={supportCode === undefined ? undefined : translate('supportCode', { code: supportCode })}
    />
  );
}
