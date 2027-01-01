import { useTranslations } from 'next-intl';

import type { AnswerFieldProps } from '@/modules/onboarding/models/AnswerFieldProps';

const longestLine = 100;
const fieldStyles = 'w-full rounded-md border-2 border-border-strong bg-card px-4 text-h3 aria-invalid:border-danger';

/** One line for a short answer, an area for a long one. */
export function OpenAnswer({ question, values, onChange, errorId }: AnswerFieldProps) {
  const translate = useTranslations('onboarding');
  const { key, label, config } = question;
  const text = values[0] ?? '';
  const hintId = `${key}-hint`;
  const fieldProps = {
    id: key,
    name: key,
    value: text,
    'aria-invalid': errorId !== undefined,
    'aria-describedby': errorId === undefined ? hintId : `${errorId} ${hintId}`,
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={key} className="text-small font-semibold">
        {label}
      </label>
      {config.max !== null && config.max <= longestLine ? (
        <input
          {...fieldProps}
          onChange={(event) => {
            onChange([event.target.value]);
          }}
          className={`min-h-14 ${fieldStyles}`}
        />
      ) : (
        <textarea
          {...fieldProps}
          rows={6}
          onChange={(event) => {
            onChange([event.target.value]);
          }}
          className={`py-3 ${fieldStyles}`}
        />
      )}
      <p id={hintId} className="text-small text-ink-soft">
        {translate('textLength', { min: config.min ?? 0, max: config.max ?? 0 })}
      </p>
    </div>
  );
}
