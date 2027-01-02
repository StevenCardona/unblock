// @vitest-environment jsdom
import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AdminAccount } from '@unblock/contracts/admin/admin-account';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createAdmin, getAdmins, updateAdmin } from '@/modules/admins/apis/adminsApi';
import { getAdminMe } from '@/modules/auth/apis/authApi';
import { ApiError } from '@/shared/api/ApiError';
import { renderScreen } from '@/testing/renderScreen';

import { AdminsScreen } from './AdminsScreen';

vi.mock('@/modules/admins/apis/adminsApi');
vi.mock('@/modules/auth/apis/authApi');

const ana: AdminAccount = {
  id: '01940000-0000-7000-8000-000000000001',
  name: 'Ana',
  email: 'ana@example.com',
  role: 'super_admin',
  isActive: true,
  hasAuthenticator: true,
  lastSignInAt: '2027-01-15T12:00:00.000Z',
};
const leo: AdminAccount = {
  ...ana,
  id: '01940000-0000-7000-8000-000000000002',
  name: 'Leo',
  email: 'leo@example.com',
  role: 'support',
  hasAuthenticator: false,
  lastSignInAt: null,
};

beforeEach(async () => {
  vi.mocked(getAdmins).mockResolvedValue([ana, leo]);
  vi.mocked(getAdminMe).mockResolvedValue(ana);
  renderScreen(<AdminsScreen />);
  await screen.findByText('leo@example.com');
});

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe('AdminsScreen', () => {
  it('does not let a person change their own row', () => {
    const ownRow = within(screen.getByRole('row', { name: /ana@example\.com/ }));

    expect(ownRow.queryByRole('combobox')).toBeNull();
    expect(ownRow.queryByRole('button')).toBeNull();
    expect(screen.getByRole('combobox', { name: 'Rol de Leo' })).toBeDefined();
  });

  it('changes a role only after the person confirms it', async () => {
    vi.mocked(updateAdmin).mockResolvedValue();

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Rol de Leo' }), 'analyst');
    expect(updateAdmin).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog').textContent).toContain('Pasará de Soporte a Analista');
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar rol' }));

    expect(vi.mocked(updateAdmin).mock.calls[0]?.[0]).toEqual({ adminId: leo.id, change: { role: 'analyst' } });
  });

  it('returns the keyboard to the same button when a dialog closes with Escape', async () => {
    const removeAccess = screen.getByRole('button', { name: 'Quitar acceso: Leo' });

    await userEvent.click(removeAccess);
    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).toBeNull();
    await vi.waitFor(() => {
      expect(document.activeElement).toBe(removeAccess);
    });
  });

  it('explains why a change was refused', async () => {
    vi.mocked(updateAdmin).mockRejectedValue(new ApiError({ status: 409, code: 'admin.last_super_admin' }));

    await userEvent.click(screen.getByRole('button', { name: 'Quitar acceso: Leo' }));
    await userEvent.click(screen.getByRole('button', { name: 'Quitar acceso' }));

    expect((await screen.findByRole('alert')).textContent).toContain('único súper administrador');
  });

  it('invites someone and says where the email went', async () => {
    vi.mocked(createAdmin).mockResolvedValue();

    await userEvent.click(screen.getByRole('button', { name: 'Invitar a alguien' }));
    await userEvent.click(screen.getByRole('button', { name: 'Enviar invitación' }));
    expect(screen.getByText('Escribe un correo válido.')).toBeDefined();
    await userEvent.type(screen.getByLabelText('Nombre'), 'Sam');
    await userEvent.type(screen.getByLabelText('Correo'), 'sam@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar invitación' }));

    expect(await screen.findByText('Invitación enviada a sam@example.com.')).toBeDefined();
    expect(vi.mocked(createAdmin).mock.calls[0]?.[0]).toEqual({
      name: 'Sam',
      email: 'sam@example.com',
      role: 'analyst',
    });
  });
});
