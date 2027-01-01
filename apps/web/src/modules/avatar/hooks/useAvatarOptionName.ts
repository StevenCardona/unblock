import type { AvatarPart } from '@unblock/contracts/avatar/avatar-parts';
import { useTranslations } from 'next-intl';

/** Name of an option. A test checks that every option of the catalog has one. */
export function useAvatarOptionName(): (part: AvatarPart, option: string) => string {
  const translate = useTranslations('avatar.options');

  return (part, option) => translate(`${part}.${option}` as Parameters<typeof translate>[0]);
}
