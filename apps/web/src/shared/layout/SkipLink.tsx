import { useTranslations } from 'next-intl';

export const mainContentId = 'main';

/** First stop of the keyboard on every page: jumps over the navigation. */
export function SkipLink() {
  const translate = useTranslations('common');

  return (
    <a
      href={`#${mainContentId}`}
      className="sr-only z-50 bg-brand font-semibold text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:px-4 focus:py-2"
    >
      {translate('skipToContent')}
    </a>
  );
}
