import type { AdminRole } from '@unblock/contracts/admin/admin-role';

import { routes } from './routes';

/** Sections of the panel and the roles that see them (KB 11 §1). The API checks the same roles on its own. */
export const panelSections = {
  admins: { href: routes.admins(), roles: ['super_admin'] },
  audit: { href: routes.audit(), roles: ['super_admin'] },
} satisfies Record<string, { href: string; roles: AdminRole[] }>;

export type PanelSectionKey = keyof typeof panelSections;

const sectionKeys = Object.keys(panelSections) as PanelSectionKey[];

export function canOpenSection(role: AdminRole, section: PanelSectionKey): boolean {
  const allowedRoles: AdminRole[] = panelSections[section].roles;

  return allowedRoles.includes(role);
}

/** In the order of the sidebar. */
export function listSections(role: AdminRole): PanelSectionKey[] {
  return sectionKeys.filter((section) => canOpenSection(role, section));
}
