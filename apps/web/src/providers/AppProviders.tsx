'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { getQueryClient } from '@/shared/api/getQueryClient';

import { ServiceWorkerRegistration } from './ServiceWorkerRegistration';

type AppProvidersProps = {
  children: ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      <ServiceWorkerRegistration />
      {children}
    </QueryClientProvider>
  );
}
