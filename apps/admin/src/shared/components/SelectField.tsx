import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

type SelectFieldProps = Omit<ComponentProps<'select'>, 'id'> & {
  id: string;
  label: string;
  /** Keeps the label only for screen readers, when the column or the place already says it */
  isLabelHidden?: boolean;
  options: readonly { value: string; label: string }[];
};

export function SelectField({
  id,
  label,
  isLabelHidden = false,
  options,
  className,
  ...selectProps
}: SelectFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={cn('text-small font-semibold', isLabelHidden && 'sr-only')}>
        {label}
      </label>
      <select
        id={id}
        className={cn('min-h-tap rounded-md border-2 border-border-strong bg-card px-3', className)}
        {...selectProps}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
