import { useTranslations } from 'next-intl';

import { ApiError } from '@/shared/api/ApiError';

/** Gives the friendly text of a failed call; never what the server wrote. */
export function useApiErrorMessage(): (error: unknown) => string {
  const translate = useTranslations('errors');

  return (error) => {
    const code = error instanceof ApiError ? error.code : 'server.unexpected';
    // The API may add codes that this version of the panel does not know, so the key is checked at run time
    const messageKey = code as Parameters<typeof translate>[0];

    return translate(translate.has(messageKey) ? messageKey : 'server.unexpected');
  };
}
