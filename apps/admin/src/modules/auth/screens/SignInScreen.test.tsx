// @vitest-environment jsdom
import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { signIn, verifyAuthenticatorCode, verifyRecoveryCode } from '@/modules/auth/apis/authApi';
import { openPanel } from '@/modules/auth/utils/openPanel';
import { ApiError } from '@/shared/api/ApiError';
import { renderScreen } from '@/testing/renderScreen';

import { SignInScreen } from './SignInScreen';

vi.mock('@/modules/auth/apis/authApi');
vi.mock('@/modules/auth/utils/openPanel');

beforeEach(() => {
  renderScreen(<SignInScreen />);
});

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

async function submitCredentials(): Promise<void> {
  await userEvent.type(screen.getByLabelText('Correo'), 'ana@example.com');
  await userEvent.type(screen.getByLabelText('Contraseña'), 'three long words');
  await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
}

describe('SignInScreen', () => {
  it('asks for the code of the app and then opens the panel', async () => {
    vi.mocked(signIn).mockResolvedValue({ nextStep: 'code' });
    vi.mocked(verifyAuthenticatorCode).mockResolvedValue();

    await submitCredentials();
    await userEvent.type(await screen.findByLabelText('Código de 6 dígitos'), '042137');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    await waitFor(() => {
      expect(openPanel).toHaveBeenCalledOnce();
    });
    expect(vi.mocked(verifyAuthenticatorCode).mock.calls[0]?.[0]).toBe('042137');
  });

  it('sets the app up the first time and shows the recovery codes before opening the panel', async () => {
    vi.mocked(signIn).mockResolvedValue({
      nextStep: 'set-up',
      authenticator: { totpUri: 'otpauth://totp/Unblock:ana?secret=ABCDEFGH', recoveryCodes: ['aaaaa-bbbbb'] },
    });
    vi.mocked(verifyAuthenticatorCode).mockResolvedValue();

    await submitCredentials();
    expect(await screen.findByText('ABCD EFGH')).toBeDefined();
    await userEvent.type(screen.getByLabelText('Código de 6 dígitos'), '042137');
    await userEvent.click(screen.getByRole('button', { name: 'Activar e ingresar' }));

    expect(await screen.findByText('aaaaa-bbbbb')).toBeDefined();
    expect(openPanel).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Ya los guardé, entrar al panel' }));
    expect(openPanel).toHaveBeenCalledOnce();
  });

  it('accepts a recovery code instead of the app', async () => {
    vi.mocked(signIn).mockResolvedValue({ nextStep: 'code' });
    vi.mocked(verifyRecoveryCode).mockRejectedValueOnce(new ApiError({ status: 401, code: 'INVALID_BACKUP_CODE' }));

    await submitCredentials();
    await userEvent.click(await screen.findByRole('button', { name: 'Usar un código de recuperación' }));
    await userEvent.type(screen.getByLabelText('Código de recuperación'), ' aaaaa-bbbbb ');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByText('Ese código no sirve o ya se usó.')).toBeDefined();
    expect(vi.mocked(verifyRecoveryCode).mock.calls[0]?.[0]).toBe('aaaaa-bbbbb');
    expect(openPanel).not.toHaveBeenCalled();
  });

  it.each([
    { code: 'INVALID_EMAIL_OR_PASSWORD', text: 'no coinciden' },
    { code: 'BANNED_USER', text: 'no tiene acceso al panel' },
    { code: 'ACCOUNT_TEMPORARILY_LOCKED', text: 'espera 15 minutos' },
  ])('explains $code', async ({ code, text }) => {
    vi.mocked(signIn).mockRejectedValue(new ApiError({ status: 400, code }));

    await submitCredentials();

    expect((await screen.findByRole('alert')).textContent).toContain(text);
  });
});
