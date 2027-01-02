'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { useAdminMe } from '@/modules/auth/hooks/useAdminMe';
import { PageHeader } from '@/shared/components/PageHeader';
import { listSections, panelSections } from '@/shared/constants/panelSections';

/** First page of the panel. The metrics arrive with S44. */
export function PanelHomeScreen() {
  const translate = useTranslations();
  const { name, role } = useAdminMe();
  const sections = listSections(role);

  return (
    <>
      <PageHeader title={translate('home.title', { name })} description={translate('home.description')} />
      {sections.length === 0 && <p className="text-ink-soft">{translate('home.noSections')}</p>}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => (
          <li key={section}>
            <Link
              href={panelSections[section].href}
              className="block h-full rounded-lg border border-border bg-card p-5 shadow-card hover:border-brand"
            >
              <span className="block font-display text-h3 font-bold">{translate(`panel.${section}`)}</span>
              <span className="mt-1 block text-small text-ink-soft">{translate(`${section}.description`)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
