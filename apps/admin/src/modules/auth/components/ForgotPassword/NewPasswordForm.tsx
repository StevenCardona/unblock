import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { FormProvider, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { NewPasswordFields } from '@/modules/auth/components/NewPasswordFields';
import { newPasswordFormSchema } from '@/modules/auth/schemas/newPasswordFormSchema';
import { Alert } from '@/shared/components/Alert';

type NewPasswordFormProps = {
  isPending: boolean;
  errorMessage: string | undefined;
  onSubmit: (password: string) => void;
};

export function NewPasswordForm({ isPending, errorMessage, onSubmit }: NewPasswordFormProps) {
  const translate = useTranslations('auth');
  const form = useForm({
    resolver: zodResolver(newPasswordFormSchema),
    defaultValues: { password: '', passwordConfirmation: '' },
  });

  return (
    <FormProvider {...form}>
      {errorMessage !== undefined && <Alert tone="danger">{errorMessage}</Alert>}
      <form
        method="post"
        noValidate
        onSubmit={(event) =>
          void form.handleSubmit(({ password }) => {
            onSubmit(password);
          })(event)
        }
        className="flex flex-col gap-4"
      >
        <NewPasswordFields passwordLabel={translate('fields.newPassword')} />
        <Alert tone="warning">{translate('forgotPassword.password.closesSessions')}</Alert>
        <Button type="submit" size="large" disabled={isPending}>
          {translate('forgotPassword.password.submit')}
        </Button>
      </form>
    </FormProvider>
  );
}
