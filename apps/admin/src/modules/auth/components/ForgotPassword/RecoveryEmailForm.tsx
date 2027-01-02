import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { Button, buttonVariants } from '@/components/ui/button';
import { TextField } from '@/modules/auth/components/TextField';
import { useValidationMessage } from '@/modules/auth/hooks/useValidationMessage';
import { emailFormSchema } from '@/modules/auth/schemas/emailFormSchema';
import { Alert } from '@/shared/components/Alert';
import { routes } from '@/shared/constants/routes';

type RecoveryEmailFormProps = {
  isPending: boolean;
  errorMessage: string | undefined;
  onSubmit: (email: string) => void;
};

export function RecoveryEmailForm({ isPending, errorMessage, onSubmit }: RecoveryEmailFormProps) {
  const translate = useTranslations('auth');
  const getMessage = useValidationMessage();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(emailFormSchema),
    defaultValues: { email: '' },
  });

  return (
    <>
      <p className="text-ink-soft">{translate('forgotPassword.email.description')}</p>
      {errorMessage !== undefined && <Alert tone="danger">{errorMessage}</Alert>}
      <form
        method="post"
        noValidate
        onSubmit={(event) =>
          void handleSubmit(({ email }) => {
            onSubmit(email);
          })(event)
        }
        className="flex flex-col gap-4"
      >
        <TextField
          {...register('email')}
          type="email"
          label={translate('fields.email')}
          autoComplete="email"
          placeholder={translate('fields.emailPlaceholder')}
          error={getMessage(formState.errors.email?.message)}
        />
        <Button type="submit" size="large" disabled={isPending}>
          {translate('forgotPassword.email.submit')}
        </Button>
      </form>
      <Link href={routes.signIn()} className={buttonVariants({ variant: 'ghost' })}>
        <ArrowLeft aria-hidden className="size-5" />
        {translate('forgotPassword.email.back')}
      </Link>
    </>
  );
}
