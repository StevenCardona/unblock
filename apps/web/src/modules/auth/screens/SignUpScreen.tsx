'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { AuthSplit } from '@/modules/auth/components/AuthSplit';
import { ConsentCheckbox } from '@/modules/auth/components/ConsentCheckbox';
import { FormErrorSummary } from '@/modules/auth/components/FormErrorSummary';
import { NewPasswordFields } from '@/modules/auth/components/NewPasswordFields';
import { TextField } from '@/modules/auth/components/TextField';
import { useSignUp } from '@/modules/auth/hooks/useSignUp';
import { useValidationMessage } from '@/modules/auth/hooks/useValidationMessage';
import { signUpFormSchema, type SignUpFormValues } from '@/modules/auth/schemas/signUpFormSchema';
import { Alert } from '@/shared/components/Alert';
import { routes } from '@/shared/constants/routes';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';
import { buildPublicPath } from '@/shared/seo/buildPublicPath';

const emptyForm: SignUpFormValues = {
  email: '',
  password: '',
  passwordConfirmation: '',
  acceptsTerms: false,
  acceptsPrivacy: false,
  isAdult: false,
};

export function SignUpScreen() {
  const translate = useTranslations('auth');
  const uiLanguage = useLocale();
  const getMessage = useValidationMessage();
  const getErrorMessage = useApiErrorMessage();
  const signUp = useSignUp();
  const form = useForm({ resolver: zodResolver(signUpFormSchema), defaultValues: emptyForm });
  const { errors } = form.formState;

  function createAccount({ email, password }: SignUpFormValues): void {
    signUp.mutate({ email, password, uiLanguage });
  }

  /** Opens in another tab, so nothing written in the form is lost. */
  function renderLegalLink(path: string) {
    return function LegalLink(label: ReactNode) {
      return (
        <Link
          href={buildPublicPath(uiLanguage, path)}
          target="_blank"
          className="font-semibold text-brand-text underline"
        >
          {label}
        </Link>
      );
    };
  }

  return (
    <AuthSplit
      aside={
        <>
          <div className="flex flex-col gap-6">
            <Image src="/worlds/02-daily-standup.svg" alt="" width={120} height={120} />
            <p className="max-w-[14ch] font-display text-display font-bold text-white">{translate('signUp.slogan')}</p>
            <div className="flex items-end gap-3">
              <Image
                src="/guides/01-maya.svg"
                alt=""
                width={72}
                height={72}
                className="shrink-0 rounded-pill border-3 border-card bg-brand-tint"
              />
              <p className="max-w-sm rounded-lg rounded-bl-sm border-2 border-white/10 bg-night-raised px-4 py-3 text-small">
                <span className="block text-micro font-bold text-xp-bright uppercase">{translate('signUp.guide')}</span>
                {translate('signUp.guideLine')}
              </p>
            </div>
          </div>
          <p className="text-micro text-night-muted">{translate('signUp.conditions')}</p>
        </>
      }
    >
      <div>
        <h1 className="text-h1">{translate('signUp.title')}</h1>
        <p className="mt-2 text-ink-soft">{translate('signUp.description')}</p>
      </div>
      <FormErrorSummary errors={errors} fieldNames={Object.keys(emptyForm)} />
      {signUp.isError && <Alert tone="danger">{getErrorMessage(signUp.error)}</Alert>}
      <FormProvider {...form}>
        <form
          method="post"
          noValidate
          onSubmit={(event) => void form.handleSubmit(createAccount)(event)}
          className="flex flex-col gap-4"
        >
          <TextField
            {...form.register('email')}
            type="email"
            label={translate('fields.email')}
            autoComplete="email"
            placeholder={translate('fields.emailPlaceholder')}
            error={getMessage(errors.email?.message)}
          />
          <NewPasswordFields passwordLabel={translate('fields.password')} />
          <div className="flex flex-col gap-3">
            <ConsentCheckbox {...form.register('acceptsTerms')} error={getMessage(errors.acceptsTerms?.message)}>
              {translate.rich('signUp.acceptTerms', { link: renderLegalLink('/terms') })}
            </ConsentCheckbox>
            <ConsentCheckbox {...form.register('acceptsPrivacy')} error={getMessage(errors.acceptsPrivacy?.message)}>
              {translate.rich('signUp.acceptPrivacy', { link: renderLegalLink('/privacy') })}
            </ConsentCheckbox>
            <ConsentCheckbox {...form.register('isAdult')} error={getMessage(errors.isAdult?.message)}>
              {translate('signUp.isAdult')}
            </ConsentCheckbox>
          </div>
          <Button type="submit" size="large" disabled={signUp.isPending}>
            {translate(signUp.isPending ? 'signUp.submitting' : 'signUp.submit')}
          </Button>
        </form>
      </FormProvider>
      <p className="text-center text-small text-ink-soft">
        {translate('signUp.haveAccount')}{' '}
        <Link href={routes.signIn()} className="font-semibold text-brand-text underline">
          {translate('signUp.signIn')}
        </Link>
      </p>
    </AuthSplit>
  );
}
