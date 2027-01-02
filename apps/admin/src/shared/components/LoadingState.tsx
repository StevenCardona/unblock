import { useTranslations } from 'next-intl';

export function LoadingState() {
  const translate = useTranslations('common');

  return (
    <p role="status" className="py-12 text-center text-ink-soft">
      {translate('loading')}
    </p>
  );
}
