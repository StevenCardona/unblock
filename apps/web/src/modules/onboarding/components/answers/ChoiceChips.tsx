import { cn } from '@/lib/cn';
import type { AnswerFieldProps } from '@/modules/onboarding/models/AnswerFieldProps';
import { toggleChoice } from '@/modules/onboarding/utils/toggleChoice';

/** Small options of a multiple question. */
export function ChoiceChips({ question, values, onChange, errorId }: AnswerFieldProps) {
  const { key, label, config, options } = question;
  const isFull = config.max !== null && values.length >= config.max;

  return (
    <fieldset aria-describedby={errorId} className="flex flex-wrap gap-2">
      <legend className="sr-only">{label}</legend>
      {options.map(({ value, label: optionLabel }) => {
        const isChosen = values.includes(value);

        return (
          <label
            key={value}
            className={cn(
              'inline-flex min-h-tap cursor-pointer items-center rounded-pill border-2 border-border bg-card px-4 text-small font-semibold',
              'hover:border-brand-tint-strong has-focus-visible:shadow-(--focus-ring) has-disabled:cursor-not-allowed has-disabled:text-ink-soft',
              isChosen && 'border-brand bg-brand text-white',
            )}
          >
            <input
              type="checkbox"
              name={key}
              value={value}
              checked={isChosen}
              disabled={isFull && !isChosen}
              onChange={() => {
                onChange(toggleChoice(values, value));
              }}
              className="sr-only"
            />
            {optionLabel}
          </label>
        );
      })}
    </fieldset>
  );
}
