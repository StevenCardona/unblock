import { CircleAlert } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

type TextFieldProps = Omit<ComponentProps<'input'>, 'id' | 'name'> & {
  /** Also the id of the input, where the error summary links to */
  name: string;
  label: string;
  error?: string | undefined;
  /** Right side of the label row */
  labelEnd?: ReactNode;
  /** Inside the input, on the right */
  inputEnd?: ReactNode;
  /** Under the input when there is no error */
  hint?: ReactNode;
};

export function TextField({ name, label, error, labelEnd, inputEnd, hint, className, ...inputProps }: TextFieldProps) {
  const errorId = `${name}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={name} className="text-small font-semibold">
          {label}
        </label>
        {labelEnd}
      </div>
      <div className="relative">
        <input
          id={name}
          name={name}
          aria-invalid={error !== undefined}
          aria-describedby={error === undefined ? undefined : errorId}
          className={cn(
            'min-h-12 w-full rounded-md border-2 border-border-strong bg-card px-4 placeholder:text-ink-soft',
            error !== undefined && 'border-danger',
            inputEnd !== undefined && 'pr-14',
            className,
          )}
          {...inputProps}
        />
        {inputEnd !== undefined && <div className="absolute inset-y-0 right-1 flex items-center">{inputEnd}</div>}
      </div>
      {error === undefined ? (
        hint
      ) : (
        <p id={errorId} className="flex items-center gap-1.5 text-small font-semibold text-danger-text">
          <CircleAlert aria-hidden className="size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
