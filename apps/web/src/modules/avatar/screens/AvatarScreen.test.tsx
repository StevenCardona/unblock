// @vitest-environment jsdom
import enMessages from '@messages/en.json';
import esMessages from '@messages/es.json';
import { cleanup, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { defaultAvatarConfig } from '@unblock/contracts/avatar/avatar';
import { avatarParts } from '@unblock/contracts/avatar/avatar-parts';
import { Suspense } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { getAvatar, saveAvatar } from '@/modules/avatar/apis/avatarApi';
import { ApiError } from '@/shared/api/ApiError';
import { getQueryClient } from '@/shared/api/getQueryClient';
import { renderScreen } from '@/testing/renderScreen';

import { AvatarScreen } from './AvatarScreen';

vi.mock('@/modules/avatar/apis/avatarApi');

beforeEach(async () => {
  vi.mocked(getAvatar).mockResolvedValue({ config: defaultAvatarConfig });
  renderScreen(
    <Suspense>
      <AvatarScreen />
    </Suspense>,
  );
  await screen.findByRole('heading', { name: 'Tu personaje' });
});

afterEach(() => {
  cleanup();
  getQueryClient().clear();
  vi.resetAllMocks();
});

it('saves the chosen pieces of several tabs', async () => {
  const config = { ...defaultAvatarConfig, skinTone: 'tone5' as const, hairStyle: 'curly' as const };
  vi.mocked(saveAvatar).mockResolvedValue({ config });

  await userEvent.click(screen.getByRole('radio', { name: 'Tono 5' }));
  await userEvent.click(screen.getByRole('tab', { name: 'Peinado' }));
  await userEvent.click(screen.getByRole('radio', { name: 'Rizado' }));
  await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

  expect(await screen.findByText('Guardamos tu personaje.')).toBeTruthy();
  expect(vi.mocked(saveAvatar).mock.calls[0]?.[0]).toEqual(config);
});

it('keeps the pieces when the API fails', async () => {
  vi.mocked(saveAvatar).mockRejectedValue(new ApiError({ status: 500, code: 'server.internal' }));

  await userEvent.click(screen.getByRole('radio', { name: 'Tono 5' }));
  await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.getByRole('radio', { name: 'Tono 5' })).toHaveProperty('checked', true);
});

it('names every piece and option in both languages', () => {
  for (const { avatar } of [esMessages, enMessages]) {
    expect(Object.keys(avatar.parts)).toEqual(Object.keys(avatarParts));
    expect(Object.entries(avatar.options).map(([part, names]) => [part, Object.keys(names)])).toEqual(
      Object.entries(avatarParts),
    );
  }
});
