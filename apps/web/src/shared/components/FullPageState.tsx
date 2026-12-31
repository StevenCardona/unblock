import type { ReactNode } from 'react';

type FullPageStateProps = {
  /** Illustration or code above the title */
  symbol: ReactNode;
  title: string;
  description: string;
  actions: ReactNode;
  note?: string | undefined;
};

/** A message that takes the whole page: error, not found, offline, blocked. */
export function FullPageState({ symbol, title, description, actions, note }: FullPageStateProps) {
  return (
    <div className="flex min-h-[70dvh] items-center justify-center px-4 py-8">
      <div className="flex w-full max-w-lg flex-col items-center gap-3 rounded-lg border border-border bg-card px-8 py-12 text-center shadow-card">
        {symbol}
        <h1 className="text-h2">{title}</h1>
        <p className="text-ink-soft">{description}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">{actions}</div>
        {note !== undefined && <p className="text-micro text-ink-soft">{note}</p>}
      </div>
    </div>
  );
}
