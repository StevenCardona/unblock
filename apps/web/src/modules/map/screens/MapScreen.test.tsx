// @vitest-environment jsdom
import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { defaultAvatarConfig } from '@unblock/contracts/avatar/avatar';
import type { SeasonMapResponse } from '@unblock/contracts/curriculum/season-map';
import { Suspense } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { getAvatar } from '@/modules/avatar/apis/avatarApi';
import { getSeasonMap } from '@/modules/map/apis/mapApi';
import { getQueryClient } from '@/shared/api/getQueryClient';
import { renderScreen } from '@/testing/renderScreen';

import { MapScreen } from './MapScreen';

vi.mock('@/modules/map/apis/mapApi');
vi.mock('@/modules/avatar/apis/avatarApi');

const seasonMap: SeasonMapResponse = {
  cefrLevel: 'A2',
  isExploreMode: true,
  worlds: [
    { key: 'first-day', name: 'First Day', illustrationKey: '01-first-day', lockReason: 'explore_mode' },
    { key: 'job-interview', name: 'Job Interview', illustrationKey: '10-job-interview', lockReason: 'explore_mode' },
  ],
};

async function renderMap(response: SeasonMapResponse): Promise<void> {
  vi.mocked(getSeasonMap).mockResolvedValue(response);
  renderScreen(
    <Suspense>
      <MapScreen />
    </Suspense>,
  );
  await screen.findByRole('heading', { name: 'Tu mapa' });
}

beforeEach(() => {
  vi.mocked(getAvatar).mockResolvedValue({ config: defaultAvatarConfig });
});

afterEach(() => {
  cleanup();
  getQueryClient().clear();
  vi.resetAllMocks();
});

it('shows every world locked, in order, and each one can be visited', async () => {
  await renderMap(seasonMap);

  const worlds = within(screen.getByRole('list', { name: 'Mundos de la temporada' })).getAllByRole('link');

  expect(worlds.map((world) => world.textContent)).toEqual(['First Day. Bloqueado', 'Job Interview. Bloqueado']);
  expect(worlds.map((world) => world.getAttribute('href'))).toEqual([
    '/map/worlds/first-day',
    '/map/worlds/job-interview',
  ]);
  expect(screen.getByRole('img', { name: 'Tu personaje' })).toBeTruthy();
});

it('says that the placement test is coming', async () => {
  await renderMap(seasonMap);

  const callToAction = screen.getByRole('heading', { name: 'Estás explorando' }).closest('section');
  await userEvent.click(within(callToAction ?? document.body).getByRole('button', { name: 'Hacer la prueba' }));

  expect(within(callToAction ?? document.body).getByRole('status').textContent).toMatch(/llega pronto/);
});

it('does not ask for the test once it is done', async () => {
  await renderMap({
    ...seasonMap,
    isExploreMode: false,
    worlds: seasonMap.worlds.map((world) => ({ ...world, lockReason: null })),
  });

  expect(screen.queryByRole('button', { name: 'Hacer la prueba' })).toBeNull();
  expect(screen.queryByText(/Bloqueado/)).toBeNull();
});
