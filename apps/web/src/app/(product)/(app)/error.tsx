'use client';

import { ErrorState, type ErrorStateProps } from '@/shared/components/ErrorState';

export default function AppError({ error, retry }: ErrorStateProps) {
  return <ErrorState error={error} retry={retry} />;
}
