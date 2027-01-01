import type { AvatarConfig } from '@unblock/contracts/avatar/avatar';
import { avatarParts, type AvatarPart } from '@unblock/contracts/avatar/avatar-parts';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { AvatarFigure } from '@/modules/avatar/components/AvatarFigure/AvatarFigure';
import { avatarColours } from '@/modules/avatar/constants/avatarColours';
import { useAvatarOptionName } from '@/modules/avatar/hooks/useAvatarOptionName';

const face = '50 44 100 100';
const clothes = '30 100 100 100';
/** Close-up of each piece in its card. */
const viewBoxes: Partial<Record<AvatarPart, string>> = {
  faceShape: face,
  expression: face,
  eyebrows: face,
  facialHair: face,
  glasses: face,
  hairStyle: '25 20 150 150',
  top: clothes,
};

type PartPickerProps = {
  part: AvatarPart;
  config: AvatarConfig;
  onChange: (config: AvatarConfig) => void;
};

/** The options of one piece: colours as circles, and the rest as cards with the learner's own character. */
export function PartPicker({ part, config, onChange }: PartPickerProps) {
  const translate = useTranslations('avatar.parts');
  const getOptionName = useAvatarOptionName();
  const colours: Record<string, string> | undefined =
    part in avatarColours ? avatarColours[part as keyof typeof avatarColours] : undefined;

  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 text-small font-semibold">
        {translate(part)}
        {/* The circles have no text beside them, so the chosen colour is named here */}
        {colours && <span className="font-normal text-ink-soft">: {getOptionName(part, config[part])}</span>}
      </legend>
      <div className={colours ? 'flex flex-wrap gap-3' : 'grid grid-cols-3 gap-3 sm:grid-cols-4'}>
        {avatarParts[part].map((option) => {
          const optionConfig = { ...config, [part]: option };
          const optionProps = {
            part,
            option,
            isChosen: config[part] === option,
            onChoose: () => {
              onChange(optionConfig);
            },
          };

          return colours ? (
            <PartOption
              key={option}
              {...optionProps}
              className="size-tap rounded-pill border-2 border-border"
              chosenClassName="ring-3 ring-brand ring-offset-2"
            >
              <span className="sr-only">{getOptionName(part, option)}</span>
              <span aria-hidden className="block size-full rounded-pill" style={{ background: colours[option] }} />
            </PartOption>
          ) : (
            <PartOption
              key={option}
              {...optionProps}
              className="overflow-hidden rounded-md border-2 border-border bg-card text-center text-micro font-semibold"
              chosenClassName="border-brand bg-brand-tint text-brand-text"
            >
              <AvatarFigure config={optionConfig} viewBox={viewBoxes[part] ?? '0 0 200 200'} className="block w-full" />
              <span className="block px-1 py-1.5">{getOptionName(part, option)}</span>
            </PartOption>
          );
        })}
      </div>
    </fieldset>
  );
}

type PartOptionProps = {
  part: AvatarPart;
  option: string;
  isChosen: boolean;
  onChoose: () => void;
  className: string;
  chosenClassName: string;
  children: ReactNode;
};

function PartOption({ part, option, isChosen, onChoose, className, chosenClassName, children }: PartOptionProps) {
  return (
    <label
      className={cn(
        'relative block cursor-pointer hover:border-brand-tint-strong has-focus-visible:shadow-(--focus-ring)',
        className,
        isChosen && chosenClassName,
      )}
    >
      <input
        type="radio"
        name={`avatar-${part}`}
        value={option}
        checked={isChosen}
        onChange={onChoose}
        className="sr-only"
      />
      {children}
    </label>
  );
}
