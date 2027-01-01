import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import type { AnswerFieldProps } from '@/modules/onboarding/models/AnswerFieldProps';

const yearsShown = 100;
const days = Array.from({ length: 31 }, (_day, index) => (index + 1).toString().padStart(2, '0'));
const months = Array.from({ length: 12 }, (_month, index) => (index + 1).toString().padStart(2, '0'));

/** Three lists: a calendar is slow to go back to a birth date. It gives a date only when the three are chosen. */
export function PastDateAnswer({ question, values, onChange, errorId }: AnswerFieldProps) {
  const translate = useTranslations('onboarding.date');
  const locale = useLocale();
  const [savedYear = '', savedMonth = '', savedDay = ''] = values[0]?.split('-') ?? [];
  const [date, setDate] = useState({ year: savedYear, month: savedMonth, day: savedDay });
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: yearsShown }, (_year, index) => (currentYear - index).toString());
  const monthName = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' });

  function change(part: Partial<typeof date>): void {
    const newDate = { ...date, ...part };
    const isComplete = newDate.year !== '' && newDate.month !== '' && newDate.day !== '';

    setDate(newDate);
    onChange(isComplete ? [`${newDate.year}-${newDate.month}-${newDate.day}`] : []);
  }

  const lists = [
    { part: 'day', choices: days.map((day) => ({ value: day, label: Number(day).toString() })) },
    {
      part: 'month',
      choices: months.map((month) => ({ value: month, label: monthName.format(new Date(`2000-${month}-01`)) })),
    },
    { part: 'year', choices: years.map((year) => ({ value: year, label: year })) },
  ] as const;

  return (
    <fieldset aria-describedby={errorId} className="grid grid-cols-[1fr_1.4fr_1fr] gap-3">
      <legend className="sr-only">{question.label}</legend>
      {lists.map(({ part, choices }) => (
        <div key={part} className="flex flex-col gap-1.5">
          <label htmlFor={`${question.key}-${part}`} className="text-small font-semibold">
            {translate(part)}
          </label>
          <select
            id={`${question.key}-${part}`}
            value={date[part]}
            autoComplete={`bday-${part}`}
            aria-invalid={errorId !== undefined}
            onChange={(event) => {
              change({ [part]: event.target.value });
            }}
            className="min-h-14 w-full rounded-md border-2 border-border-strong bg-card px-2 aria-invalid:border-danger sm:px-4"
          >
            <option value="" disabled>
              {translate('choose')}
            </option>
            {choices.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      ))}
    </fieldset>
  );
}
