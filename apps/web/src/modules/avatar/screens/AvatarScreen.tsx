'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button, buttonVariants } from '@/components/ui/button';
import { AvatarBuilder } from '@/modules/avatar/components/AvatarBuilder/AvatarBuilder';
import { avatarQueryOptions } from '@/modules/avatar/hooks/avatarQueryOptions';
import { useSaveAvatar } from '@/modules/avatar/hooks/useSaveAvatar';
import { httpClient } from '@/shared/api/httpClient';
import { Alert } from '@/shared/components/Alert';
import { routes } from '@/shared/constants/routes';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';

/** The editor of the character (KB 16 §4 #8). Store items join it with S29. */
export function AvatarScreen() {
  const translate = useTranslations('avatar');
  const getErrorMessage = useApiErrorMessage();
  const { data: avatar } = useSuspenseQuery(avatarQueryOptions(httpClient));
  const [config, setConfig] = useState(avatar.config);
  const save = useSaveAvatar();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(config);
      }}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-h1">{translate('title')}</h1>
        <div className="flex items-center gap-3">
          <Link href={routes.map()} className={buttonVariants({ variant: 'ghost' })}>
            {translate('cancel')}
          </Link>
          <Button type="submit" disabled={save.isPending}>
            {translate(save.isPending ? 'saving' : 'save')}
          </Button>
        </div>
      </div>

      {save.error && <Alert tone="danger">{getErrorMessage(save.error)}</Alert>}
      <p role="status" className="flex items-center gap-2 font-semibold text-success-text empty:hidden">
        {save.isSuccess && (
          <>
            <CircleCheck aria-hidden className="size-5" />
            {translate('saved')}
          </>
        )}
      </p>

      <AvatarBuilder
        config={config}
        onChange={(newConfig) => {
          save.reset();
          setConfig(newConfig);
        }}
      />
    </form>
  );
}
