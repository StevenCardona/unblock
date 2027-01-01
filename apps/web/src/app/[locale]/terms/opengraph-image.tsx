import { buildOpenGraphImage, openGraphImageSize, type OpenGraphImageProps } from '@/shared/seo/buildOpenGraphImage';

export const size = openGraphImageSize;
export const contentType = 'image/png';

export default function TermsOpenGraphImage(imageProps: OpenGraphImageProps) {
  return buildOpenGraphImage(imageProps, 'marketing.legal.terms.title');
}
