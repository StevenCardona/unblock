import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

type AuthCardProps = {
  /** Icon, drawing or progress above the title */
  symbol: ReactNode;
  title: string;
  isCentered?: boolean;
  children: ReactNode;
};

/** Frame of the short steps: codes and password recovery. */
export function AuthCard({ symbol, title, isCentered = false, children }: AuthCardProps) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-8">
      <div
        className={cn(
          'flex w-full max-w-120 flex-col gap-4 rounded-lg border border-border bg-card px-4 py-10 shadow-card sm:px-8',
          isCentered && 'text-center',
        )}
      >
        <div className={cn(isCentered && 'mx-auto')}>{symbol}</div>
        <h1 className="text-h2">{title}</h1>
        {children}
      </div>
    </main>
  );
}
