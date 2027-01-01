import type { AnswerFieldProps } from '@/modules/onboarding/models/AnswerFieldProps';

import { AvatarAnswer } from './AvatarAnswer';
import { ChoiceCards } from './ChoiceCards';
import { ChoiceChips } from './ChoiceChips';
import { DateTimeAnswer } from './DateTimeAnswer';
import { LevelScale } from './LevelScale';
import { OpenAnswer } from './OpenAnswer';
import { PastDateAnswer } from './PastDateAnswer';

/** The component of each type of question (KB 03 §2). */
export function AnswerField({ timezone, ...fieldProps }: AnswerFieldProps & { timezone: string }) {
  const { type, config, options } = fieldProps.question;

  switch (type) {
    case 'single':
      return <ChoiceCards {...fieldProps} />;
    case 'multi':
      return options.some(({ icon }) => icon !== null) ? (
        <ChoiceCards {...fieldProps} />
      ) : (
        <ChoiceChips {...fieldProps} />
      );
    case 'slider':
      return <LevelScale {...fieldProps} />;
    case 'open':
      return <OpenAnswer {...fieldProps} />;
    case 'date':
      return config.dates === 'past' ? (
        <PastDateAnswer {...fieldProps} />
      ) : (
        <DateTimeAnswer {...fieldProps} timezone={timezone} />
      );
    case 'time':
      return <DateTimeAnswer {...fieldProps} timezone={timezone} />;
    case 'avatar':
      return <AvatarAnswer {...fieldProps} />;
  }
}
