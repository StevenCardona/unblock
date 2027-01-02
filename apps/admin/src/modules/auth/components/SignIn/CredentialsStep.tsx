import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { AuthCard } from '@/modules/auth/components/AuthCard';
import { PasswordField } from '@/modules/auth/components/PasswordField';
import { TextField } from '@/modules/auth/components/TextField';
import { useValidationMessage } from '@/modules/auth/hooks/useValidationMessage';
import { signInFormSchema, type SignInFormValues } from '@/modules/auth/schemas/signInFormSchema';
import { Alert } from '@/shared/components/Alert';
import { routes } from '@/shared/constants/routes';

type CredentialsStepProps = {
  isPending: boolean;
  errorMessage: string | undefined;
  onSubmit: (credentials: SignInFormValues) => void;
};

export function CredentialsStep({ isPending, errorMessage, onSubmit }: CredentialsStepProps) {
  const translate = useTranslations('auth');
  const getMessage = useValidationMessage();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(signInFormSchema),
    defaultValues: { email: '', password: '' },
  });

  return (
    <AuthCard title={translate('signIn.title')}>
      {errorMessage !== undefined && <Alert tone="danger">{errorMessage}</Alert>}
      {/* `post`: sent before the page is ready, a form would otherwise write the password in the URL */}
      <form
        method="post"
        noValidate
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
        className="flex flex-col gap-4"
      >
        <TextField
          {...register('email')}
          type="email"
          label={translate('fields.email')}
          autoComplete="username"
          error={getMessage(formState.errors.email?.message)}
        />
        <PasswordField
          {...register('password')}
          label={translate('fields.password')}
          autoComplete="current-password"
          error={getMessage(formState.errors.password?.message)}
        />
        <Button type="submit" size="large" disabled={isPending}>
          {translate(isPending ? 'signIn.submitting' : 'signIn.submit')}
        </Button>
      </form>
      <Link
        href={routes.forgotPassword()}
        className="inline-flex min-h-tap items-center self-start text-small font-semibold text-brand-text underline"
      >
        {translate('signIn.forgotPassword')}
      </Link>
      <p className="text-micro text-ink-soft">{translate('signIn.note')}</p>
    </AuthCard>
  );
}
