'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { AuthSplit } from '@/modules/auth/components/AuthSplit';
import { PasswordField } from '@/modules/auth/components/PasswordField';
import { TextField } from '@/modules/auth/components/TextField';
import { useSignIn } from '@/modules/auth/hooks/useSignIn';
import { useValidationMessage } from '@/modules/auth/hooks/useValidationMessage';
import { signInFormSchema } from '@/modules/auth/schemas/signInFormSchema';
import { Alert } from '@/shared/components/Alert';
import { routes } from '@/shared/constants/routes';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';

export function SignInScreen() {
  const translate = useTranslations('auth');
  const getMessage = useValidationMessage();
  const getErrorMessage = useApiErrorMessage();
  const signIn = useSignIn();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(signInFormSchema),
    defaultValues: { email: '', password: '' },
  });

  return (
    <AuthSplit
      aside={
        <p className="my-auto max-w-[12ch] font-display text-display font-bold text-white">
          {translate('signIn.slogan')}
        </p>
      }
    >
      <h1 className="text-h1">{translate('signIn.title')}</h1>
      {signIn.isError && <Alert tone="danger">{getErrorMessage(signIn.error)}</Alert>}
      {/* `post`: sent before the page is ready, a form would otherwise write the password in the URL */}
      <form
        method="post"
        noValidate
        onSubmit={(event) =>
          void handleSubmit((credentials) => {
            signIn.mutate(credentials);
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
        <PasswordField
          {...register('password')}
          label={translate('fields.password')}
          autoComplete="current-password"
          error={getMessage(formState.errors.password?.message)}
          labelEnd={
            <Link
              href={routes.forgotPassword()}
              className="-my-3 inline-flex min-h-tap items-center text-small font-semibold text-brand-text underline"
            >
              {translate('signIn.forgotPassword')}
            </Link>
          }
        />
        <Button type="submit" size="large" disabled={signIn.isPending}>
          {translate(signIn.isPending ? 'signIn.submitting' : 'signIn.submit')}
        </Button>
      </form>
      <p className="text-center text-small text-ink-soft">
        {translate('signIn.noAccount')}{' '}
        <Link href={routes.signUp()} className="font-semibold text-brand-text underline">
          {translate('signIn.signUp')}
        </Link>
      </p>
    </AuthSplit>
  );
}
