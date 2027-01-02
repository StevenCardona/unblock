import type { Route } from 'next';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { buttonVariants } from '@/components/ui/button';

type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  buildHref: (page: number) => Route;
};

/** Links between the pages of a list, so each page has its address. */
export function Pagination({ page, pageSize, total, buildHref }: PaginationProps) {
  const translate = useTranslations('common.pagination');
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);
  const linkStyles = buttonVariants({ variant: 'secondary', size: 'small' });

  return (
    <nav aria-label={translate('label')} className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-small text-ink-soft">{translate('range', { first, last, total })}</p>
      <div className="flex gap-2">
        {page > 1 && (
          <Link href={buildHref(page - 1)} className={linkStyles}>
            {translate('previous')}
          </Link>
        )}
        {last < total && (
          <Link href={buildHref(page + 1)} className={linkStyles}>
            {translate('next')}
          </Link>
        )}
      </div>
    </nav>
  );
}
