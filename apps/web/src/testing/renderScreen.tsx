import esMessages from '@messages/es.json';
import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';

import { getQueryClient } from '@/shared/api/getQueryClient';

/** Draws a client component in Spanish, with the providers it has in the app. */
export function renderScreen(screen: ReactNode) {
  return render(
    <NextIntlClientProvider locale="es" messages={esMessages} timeZone="UTC">
      <QueryClientProvider client={getQueryClient()}>{screen}</QueryClientProvider>
    </NextIntlClientProvider>,
  );
}
