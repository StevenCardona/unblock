// @vitest-environment jsdom
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { signUp } from '@/modules/auth/apis/authApi';
import { ApiError } from '@/shared/api/ApiError';
import { renderScreen } from '@/testing/renderScreen';

import { SignUpScreen } from './SignUpScreen';

const router = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/modules/auth/apis/authApi');

const password = 'three long words';

beforeEach(() => {
  renderScreen(<SignUpScreen />);
});

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  sessionStorage.clear();
});

async function fillForm({ confirmation = password } = {}): Promise<void> {
  await userEvent.type(screen.getByLabelText('Correo'), 'ana@example.com');
  await userEvent.type(screen.getByLabelText('Contraseña'), password);
  await userEvent.type(screen.getByLabelText('Confirma la contraseña'), confirmation);
  for (const consent of screen.getAllByRole('checkbox')) {
    await userEvent.click(consent);
  }
}

function submit(): Promise<void> {
  return userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
}

describe('SignUpScreen', () => {
  it('lists every mistake in the order of the form and does not call the API', async () => {
    await submit();

    const summary = await screen.findByRole('alert');
    expect(
      within(summary)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(['#email', '#password', '#acceptsTerms', '#acceptsPrivacy', '#isAdult']);
    expect(signUp).not.toHaveBeenCalled();
  });

  it('refuses two different passwords', async () => {
    await fillForm({ confirmation: 'another password' });
    await submit();

    expect(await screen.findByText('Las contraseñas no coinciden.')).toBeTruthy();
    expect(signUp).not.toHaveBeenCalled();
  });

  it('creates the account in the language of the page and opens the code screen', async () => {
    await fillForm();
    await submit();

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith('/verify');
    });
    expect(vi.mocked(signUp).mock.calls[0]?.[0]).toEqual({ email: 'ana@example.com', password, uiLanguage: 'es' });
  });

  it('explains why the API refused the password', async () => {
    vi.mocked(signUp).mockRejectedValue(new ApiError({ status: 400, code: 'PASSWORD_COMPROMISED' }));
    await fillForm();
    await submit();

    expect((await screen.findByRole('alert')).textContent).toContain('filtración');
    expect(router.push).not.toHaveBeenCalled();
  });
});
