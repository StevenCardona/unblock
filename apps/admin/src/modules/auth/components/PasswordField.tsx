'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, type ComponentProps } from 'react';

import { TextField } from './TextField';

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, 'type' | 'inputEnd'>;

export function PasswordField(fieldProps: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const translate = useTranslations('auth.fields');
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <TextField
      {...fieldProps}
      type={isVisible ? 'text' : 'password'}
      inputEnd={
        <button
          type="button"
          aria-label={translate(isVisible ? 'hidePassword' : 'showPassword')}
          className="inline-flex size-tap items-center justify-center rounded-md text-ink-soft hover:text-ink"
          onClick={() => {
            setIsVisible(!isVisible);
          }}
        >
          <Icon aria-hidden className="size-5" />
        </button>
      }
    />
  );
}
