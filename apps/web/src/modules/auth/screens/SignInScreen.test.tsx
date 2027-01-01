// @vitest-environment jsdom
import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { signIn } from '@/modules/auth/apis/authApi';
import { ApiError } from '@/shared/api/ApiError';
import { renderScreen } from '@/testing/renderScreen';

import { SignInScreen } from './SignInScreen';

const router = vi.hoisted(() => ({ push: vi.fn() }));
const enterApp = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/modules/auth/apis/authApi');
vi.mock('@/modules/auth/hooks/useEnterApp', () => ({ useEnterApp: () => enterApp }));

beforeEach(() => {
  renderScreen(<SignInScreen />);
});

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  sessionStorage.clear();
});

async function submitCredentials(): Promise<void> {
  await userEvent.type(screen.getByLabelText('Correo'), 'ana@example.com');
  await userEvent.type(screen.getByLabelText('Contraseña'), 'three long words');
  await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
}

describe('SignInScreen', () => {
  it('opens the code screen when the API sent a code', async () => {
    vi.mocked(signIn).mockResolvedValue('code-sent');
    await submitCredentials();

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith('/sign-in/verify');
    });
    expect(enterApp).not.toHaveBeenCalled();
  });

  it('enters the app at once on a remembered device', async () => {
    vi.mocked(signIn).mockResolvedValue('signed-in');
    await submitCredentials();

    await waitFor(() => {
      expect(enterApp).toHaveBeenCalledOnce();
    });
    expect(router.push).not.toHaveBeenCalled();
  });

  it('goes back to confirming the email when that step was never finished', async () => {
    vi.mocked(signIn).mockRejectedValue(new ApiError({ status: 403, code: 'EMAIL_NOT_VERIFIED' }));
    await submitCredentials();

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith('/verify');
    });
  });

  it.each([
    { code: 'INVALID_EMAIL_OR_PASSWORD', text: 'no coinciden' },
    { code: 'ACCOUNT_TEMPORARILY_LOCKED', text: 'espera 15 minutos' },
    { code: 'request.rate_limited', text: 'Vas muy rápido' },
    { code: 'A_CODE_FROM_THE_FUTURE', text: 'Algo salió mal' },
  ])('explains $code', async ({ code, text }) => {
    vi.mocked(signIn).mockRejectedValue(new ApiError({ status: 400, code }));
    await submitCredentials();

    expect((await screen.findByRole('alert')).textContent).toContain(text);
  });
});
