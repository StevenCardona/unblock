import { useTranslations } from 'next-intl';

/** Text of a form error, whose message is a key of `auth.validation`. */
export function useValidationMessage(): (messageKey: string | undefined) => string | undefined {
  const translate = useTranslations('auth.validation');

  return (messageKey) =>
    messageKey === undefined ? undefined : translate(messageKey as Parameters<typeof translate>[0]);
}
