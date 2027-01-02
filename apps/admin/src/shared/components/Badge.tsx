import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

const tones = {
  neutral: 'bg-sunken text-ink-soft',
  brand: 'bg-brand-tint text-brand-text',
  success: 'bg-success-tint text-success-text',
  warning: 'bg-warning-tint text-warning-text',
  danger: 'bg-danger-tint text-danger-text',
  night: 'bg-white/12 text-white',
};

type BadgeProps = {
  tone: keyof typeof tones;
  children: ReactNode;
};

export function Badge({ tone, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-pill px-2.5 font-sans text-micro font-bold whitespace-nowrap',
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}
