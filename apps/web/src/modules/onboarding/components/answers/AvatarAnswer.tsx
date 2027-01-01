import { defaultAvatarConfig } from '@unblock/contracts/avatar/avatar';
import { readAvatarAnswer, toAvatarAnswer } from '@unblock/contracts/avatar/avatar-answer';

import { AvatarBuilder } from '@/modules/avatar/components/AvatarBuilder/AvatarBuilder';
import type { AnswerFieldProps } from '@/modules/onboarding/models/AnswerFieldProps';

export function AvatarAnswer({ values, onChange }: Pick<AnswerFieldProps, 'values' | 'onChange'>) {
  return (
    <AvatarBuilder
      config={readAvatarAnswer(values) ?? defaultAvatarConfig}
      onChange={(config) => {
        onChange(toAvatarAnswer(config));
      }}
    />
  );
}
