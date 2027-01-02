import type { Metadata } from 'next';
import type { MessageKeys, Messages, NestedKeyOf } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { brandName } from '@/shared/constants/brandName';

type MessageKey = MessageKeys<Messages, NestedKeyOf<Messages>>;

/** Title of a page. The root layout already keeps every page out of search engines. */
export async function buildMetadata(titleKey: MessageKey): Promise<Metadata> {
  const translate = await getTranslations();

  return { title: `${translate(titleKey)} · ${brandName} admin` };
}
