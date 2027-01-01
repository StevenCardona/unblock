import { Check } from 'lucide-react';

import { cn } from '@/lib/cn';
import type { AnswerFieldProps } from '@/modules/onboarding/models/AnswerFieldProps';
import { toggleChoice } from '@/modules/onboarding/utils/toggleChoice';

/** Big cards: one choice, or several when the question allows it. */
export function ChoiceCards({ question, values, onChange, errorId }: AnswerFieldProps) {
  const { key, type, label, config, options } = question;
  const isMultiple = type === 'multi';
  const isFull = isMultiple && config.max !== null && values.length >= config.max;

  return (
    <fieldset aria-describedby={errorId} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => {
        const isChosen = values.includes(option.value);

        return (
          <label
            key={option.value}
            className={cn(
              'button-edge flex min-h-16 cursor-pointer items-center gap-3 rounded-md border-2 border-border bg-card px-4 py-3 font-semibold [--button-edge:var(--color-border)]',
              'hover:border-brand-tint-strong has-focus-visible:shadow-(--focus-ring) has-disabled:cursor-not-allowed has-disabled:text-ink-soft',
              isChosen && 'border-brand bg-brand-tint text-brand-text [--button-edge:var(--color-brand)]',
            )}
          >
            <input
              type={isMultiple ? 'checkbox' : 'radio'}
              name={key}
              value={option.value}
              checked={isChosen}
              disabled={isFull && !isChosen}
              onChange={() => {
                onChange(isMultiple ? toggleChoice(values, option.value) : [option.value]);
              }}
              className="sr-only"
            />
            {option.icon !== null && (
              <span
                aria-hidden
                className="inline-flex size-11 items-center justify-center rounded-md bg-sunken text-h2"
              >
                {option.icon}
              </span>
            )}
            <span>
              {option.label}
              {option.description !== null && (
                <span className="block text-small font-normal text-ink-soft">{option.description}</span>
              )}
            </span>
            <span
              aria-hidden
              className={cn(
                'ml-auto inline-flex size-6 shrink-0 items-center justify-center rounded-pill border-2 border-border-strong text-transparent',
                isChosen && 'border-brand bg-brand text-white',
              )}
            >
              <Check className="size-4" />
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
