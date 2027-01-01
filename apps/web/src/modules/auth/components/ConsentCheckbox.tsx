import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

type ConsentCheckboxProps = Omit<ComponentProps<'input'>, 'id' | 'name' | 'type' | 'children'> & {
  /** Also the id of the input, where the error summary links to */
  name: string;
  error?: string | undefined;
  children: ReactNode;
};

export function ConsentCheckbox({ name, error, children, ...inputProps }: ConsentCheckboxProps) {
  const errorId = `${name}-error`;

  return (
    <div className="text-small">
      <label className={cn('flex min-h-6 cursor-pointer items-start gap-3', error !== undefined && 'text-danger-text')}>
        <input
          id={name}
          name={name}
          type="checkbox"
          aria-invalid={error !== undefined}
          aria-describedby={error === undefined ? undefined : errorId}
          className="size-5.5 shrink-0 accent-brand"
          {...inputProps}
        />
        <span>{children}</span>
      </label>
      {error !== undefined && (
        <p id={errorId} className="ml-8.5 font-semibold text-danger-text">
          {error}
        </p>
      )}
    </div>
  );
}
