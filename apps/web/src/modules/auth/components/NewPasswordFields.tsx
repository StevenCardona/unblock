import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';

import { useValidationMessage } from '@/modules/auth/hooks/useValidationMessage';
import type { NewPasswordFormValues } from '@/modules/auth/schemas/newPasswordFormSchema';

import { PasswordField } from './PasswordField';
import { PasswordStrength } from './PasswordStrength';

type NewPasswordFieldsProps = {
  passwordLabel: string;
};

/** A new password written twice, inside the form that saves it. */
export function NewPasswordFields({ passwordLabel }: NewPasswordFieldsProps) {
  const translate = useTranslations('auth.fields');
  const getMessage = useValidationMessage();
  const { register, control, formState } = useFormContext<NewPasswordFormValues>();
  const password = useWatch({ control, name: 'password' });

  return (
    <>
      <PasswordField
        {...register('password')}
        label={passwordLabel}
        autoComplete="new-password"
        error={getMessage(formState.errors.password?.message)}
        hint={<PasswordStrength password={password} />}
      />
      <PasswordField
        {...register('passwordConfirmation')}
        label={translate('passwordConfirmation')}
        autoComplete="new-password"
        error={getMessage(formState.errors.passwordConfirmation?.message)}
      />
    </>
  );
}
