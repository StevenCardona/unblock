import { cn } from '@/lib/cn';
import type { AnswerFieldProps } from '@/modules/onboarding/models/AnswerFieldProps';

/** Skill of each scale. The letter goes with the name: colour alone does not tell them apart (DESIGN.md). */
const skillBadges: Record<string, { letter: string; colours: string }> = {
  self_level_listening: { letter: 'L', colours: 'bg-skill-l-tint text-skill-l-text' },
  self_level_speaking: { letter: 'S', colours: 'bg-skill-s-tint text-skill-s-text' },
  self_level_reading: { letter: 'R', colours: 'bg-skill-r-tint text-skill-r-text' },
  self_level_writing: { letter: 'W', colours: 'bg-skill-w-tint text-skill-w-text' },
};

/** From 1 to 5, with what each point means (KB 03 §4). */
export function LevelScale({ question, values, onChange, errorId }: AnswerFieldProps) {
  const { key, label, options } = question;
  const badge = skillBadges[key];
  const chosenOption = options.find(({ value }) => values.includes(value));

  return (
    <fieldset aria-describedby={errorId} className="flex flex-col gap-2">
      <legend className="mb-2 font-semibold">
        {badge && (
          <span
            aria-hidden
            className={cn(
              'mr-2 inline-flex size-8 items-center justify-center rounded-sm font-display font-bold',
              badge.colours,
            )}
          >
            {badge.letter}
          </span>
        )}
        {label}
      </legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex min-h-tap cursor-pointer items-center gap-3 rounded-md border-2 border-border bg-card px-3 py-2 text-small sm:flex-col sm:gap-1 sm:text-center',
              'hover:border-brand-tint-strong has-focus-visible:shadow-(--focus-ring)',
              option === chosenOption && 'border-brand bg-brand-tint text-brand-text',
            )}
          >
            <input
              type="radio"
              name={key}
              value={option.value}
              checked={option === chosenOption}
              onChange={() => {
                onChange([option.value]);
              }}
              className="sr-only"
            />
            <span className="font-display text-h3 font-bold">{option.value}</span>
            {option.label}
          </label>
        ))}
      </div>
      {chosenOption?.description && (
        <p className="rounded-md bg-brand-tint px-4 py-3 font-semibold text-brand-text">{chosenOption.description}</p>
      )}
    </fieldset>
  );
}
