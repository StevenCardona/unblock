import { useLocale, useTranslations } from 'next-intl';

import type { AnswerFieldProps } from '@/modules/onboarding/models/AnswerFieldProps';

type DateTimeAnswerProps = AnswerFieldProps & {
  timezone: string;
};

/** A coming date or a time, with the picker of the browser. */
export function DateTimeAnswer({ question, values, onChange, errorId, timezone }: DateTimeAnswerProps) {
  const translate = useTranslations('onboarding');
  const locale = useLocale();
  const { key, type, label } = question;
  const isTime = type === 'time';
  const hintId = `${key}-hint`;

  return (
    <div className="flex max-w-80 flex-col gap-1.5">
      <label htmlFor={key} className="text-small font-semibold">
        {label}
      </label>
      <input
        id={key}
        name={key}
        type={isTime ? 'time' : 'date'}
        value={values[0] ?? ''}
        aria-invalid={errorId !== undefined}
        aria-describedby={[errorId, isTime && hintId].filter(Boolean).join(' ') || undefined}
        onChange={(event) => {
          onChange(event.target.value === '' ? [] : [event.target.value]);
        }}
        className="min-h-14 rounded-md border-2 border-border-strong bg-card px-4 aria-invalid:border-danger"
      />
      {isTime && (
        <p id={hintId} className="text-small text-ink-soft">
          {translate('timezone', {
            name: nameTimezone(timezone, locale, 'long'),
            offset: nameTimezone(timezone, locale, 'shortOffset'),
          })}
        </p>
      )}
    </div>
  );
}

function nameTimezone(timezone: string, locale: string, timeZoneName: 'long' | 'shortOffset'): string {
  const dateParts = new Intl.DateTimeFormat(locale, { timeZone: timezone, timeZoneName }).formatToParts(new Date());

  return dateParts.find(({ type }) => type === 'timeZoneName')?.value ?? timezone;
}
