import { buildOpenGraphImage, openGraphImageSize, type OpenGraphImageProps } from '@/shared/seo/buildOpenGraphImage';

export const size = openGraphImageSize;
export const contentType = 'image/png';

export default function OpenGraphImage(imageProps: OpenGraphImageProps) {
  return buildOpenGraphImage(imageProps, 'marketing.welcome.metaTitle');
}
