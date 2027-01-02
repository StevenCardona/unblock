import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { readSession } from '@/modules/auth/utils/readSession';
import { NoAccessState } from '@/shared/components/NoAccessState';
import { canOpenSection, type PanelSectionKey } from '@/shared/constants/panelSections';
import { routes } from '@/shared/constants/routes';

type SectionGateProps = {
  section: PanelSectionKey;
  children: ReactNode;
};

/** Explains a section that the role does not include, before its page asks the API for anything. */
export async function SectionGate({ section, children }: SectionGateProps) {
  const admin = await readSession();

  if (!admin) {
    redirect(routes.signIn());
  }

  return canOpenSection(admin.role, section) ? children : <NoAccessState />;
}
