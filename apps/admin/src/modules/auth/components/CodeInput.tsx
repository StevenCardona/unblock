import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';
import { codeLength } from '@/modules/auth/constants/codeRules';

type CodeInputProps = Omit<ComponentProps<'input'>, 'value' | 'onChange'> & {
  value: string;
  onCodeChange: (code: string) => void;
  hasError: boolean;
};

/**
 * Six boxes drawn over a single real input, so pasting, the code suggested by the phone and screen readers work as in
 * any other field.
 */
export function CodeInput({ value, onCodeChange, hasError, ...inputProps }: CodeInputProps) {
  return (
    <div className="relative">
      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        value={value}
        aria-invalid={hasError}
        className="peer absolute inset-0 z-10 w-full cursor-text opacity-0"
        onChange={(event) => {
          onCodeChange(event.target.value.replaceAll(/\D/g, '').slice(0, codeLength));
        }}
        {...inputProps}
      />
      <div aria-hidden className="flex justify-center gap-1.5 peer-focus:[--code-box:var(--color-brand)] sm:gap-2">
        {Array.from({ length: codeLength }, (_box, position) => (
          <span
            key={position}
            className={cn(
              'flex h-15 w-13 items-center justify-center rounded-md border-2 border-border-strong bg-card font-display text-h2 font-bold',
              hasError && 'border-danger',
              position === Math.min(value.length, codeLength - 1) && 'border-(--code-box,var(--color-border-strong))',
            )}
          >
            {value.charAt(position)}
          </span>
        ))}
      </div>
    </div>
  );
}
