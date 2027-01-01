import { CircleAlert, Info, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

const tones = {
  info: { Icon: Info, colours: 'bg-info-tint text-info-text' },
  warning: { Icon: TriangleAlert, colours: 'bg-warning-tint text-warning-text' },
  danger: { Icon: CircleAlert, colours: 'bg-danger-tint text-danger-text' },
};

type AlertProps = {
  tone: keyof typeof tones;
  children: ReactNode;
};

/** A message inside a screen. Screen readers announce the `danger` ones as soon as they appear. */
export function Alert({ tone, children }: AlertProps) {
  const { Icon, colours } = tones[tone];

  return (
    <div
      role={tone === 'danger' ? 'alert' : undefined}
      className={cn('flex gap-3 rounded-md px-4 py-3 text-left text-small', colours)}
    >
      <Icon aria-hidden className="mt-px size-5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
