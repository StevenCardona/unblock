import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

/** Also used on links that look like buttons. */
export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-md border-2 font-bold whitespace-nowrap no-underline disabled:cursor-not-allowed disabled:border-sunken disabled:bg-sunken disabled:text-ink-faint',
  {
    variants: {
      variant: {
        primary:
          'button-edge border-brand bg-brand text-white [--button-edge:var(--color-brand-deep)] hover:border-brand-hover hover:bg-brand-hover',
        success:
          'button-edge border-xp bg-xp text-on-success [--button-edge:var(--color-xp-deep)] hover:border-xp-bright hover:bg-xp-bright',
        secondary:
          'button-edge border-border bg-card text-brand-text [--button-edge:var(--color-border)] hover:bg-brand-tint',
        surface: 'button-edge border-border bg-card text-ink [--button-edge:var(--color-border)] hover:bg-page',
        onNight:
          'button-edge border-white/22 bg-white/8 text-white [--button-edge:var(--color-night-deep)] hover:bg-white/14',
        ghost: 'border-transparent bg-transparent text-brand-text hover:bg-brand-tint',
      },
      size: {
        small: 'min-h-tap px-3 text-small',
        medium: 'min-h-12 px-6 text-body',
        large: 'min-h-14 px-8 text-body',
      },
    },
    defaultVariants: { variant: 'primary', size: 'medium' },
  },
);

type ButtonProps = ComponentProps<'button'> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, type = 'button', ...buttonProps }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...buttonProps} />;
}
