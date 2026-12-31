import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { routing } from '@/i18n/routing';
import { buildOpenGraphImage, openGraphImageSize } from '@/shared/seo/buildOpenGraphImage';

export const size = openGraphImageSize;
export const contentType = 'image/png';

type OpenGraphImageProps = {
  params: Promise<{ locale: string }>;
};

export default async function OpenGraphImage({ params }: OpenGraphImageProps) {
  const { locale } = await params;
  const translate = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
  });

  return buildOpenGraphImage(translate('marketing.welcome.metaTitle'));
}
