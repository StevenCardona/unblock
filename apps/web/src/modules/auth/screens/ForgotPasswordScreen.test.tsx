// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { resetPassword } from '@/modules/auth/apis/authApi';
import { ApiError } from '@/shared/api/ApiError';
import { renderScreen } from '@/testing/renderScreen';

import { ForgotPasswordScreen } from './ForgotPasswordScreen';

vi.mock('@/modules/auth/apis/authApi');

const password = 'three long words';

beforeEach(() => {
  renderScreen(<ForgotPasswordScreen />);
});

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

async function writeEmailCodeAndPassword(): Promise<void> {
  await userEvent.type(screen.getByLabelText('Correo'), 'ana@example.com');
  await userEvent.click(screen.getByRole('button', { name: 'Enviar código' }));
  // Pasted with a space, as some email clients copy it
  await userEvent.click(await screen.findByLabelText('Código de 6 dígitos'));
  await userEvent.paste('042 137');
  await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
  await userEvent.type(screen.getByLabelText('Nueva contraseña'), password);
  await userEvent.type(screen.getByLabelText('Confirma la contraseña'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Guardar contraseña' }));
}

describe('ForgotPasswordScreen', () => {
  it('changes the password with the email and its code', async () => {
    await writeEmailCodeAndPassword();

    expect(await screen.findByRole('heading', { name: 'Tu contraseña cambió' })).toBeTruthy();
    expect(vi.mocked(resetPassword).mock.calls[0]?.[0]).toEqual({
      email: 'ana@example.com',
      code: '042137',
      password,
    });
  });

  it('goes back to the code when the API refuses it', async () => {
    vi.mocked(resetPassword).mockRejectedValue(new ApiError({ status: 400, code: 'INVALID_OTP' }));
    await writeEmailCodeAndPassword();

    expect(await screen.findByRole('heading', { name: 'Escribe el código' })).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toContain('El código no coincide');
  });

  it('stays on the password when the API refuses it', async () => {
    vi.mocked(resetPassword).mockRejectedValue(new ApiError({ status: 400, code: 'PASSWORD_COMPROMISED' }));
    await writeEmailCodeAndPassword();

    expect((await screen.findByRole('alert')).textContent).toContain('filtración');
    expect(screen.getByLabelText('Nueva contraseña')).toBeTruthy();
  });
});
