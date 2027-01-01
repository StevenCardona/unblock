import { findAnswerProblems } from '@unblock/contracts/onboarding/find-answer-problems';
import type { OnboardingAnswers, OnboardingStepResponse } from '@unblock/contracts/onboarding/onboarding';
import { ArrowLeft, CircleAlert } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { useAnswerProblemMessage } from '@/modules/onboarding/hooks/useAnswerProblemMessage';
import { ApiError } from '@/shared/api/ApiError';
import { Alert } from '@/shared/components/Alert';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';

import { AnswerField } from './answers/AnswerField';
import { OnboardingProgress } from './OnboardingProgress';

type OnboardingStepProps = {
  step: OnboardingStepResponse;
  timezone: string;
  /** From 1 */
  current: number;
  total: number;
  isSaving: boolean;
  saveError: Error | null;
  onSave: (answers: OnboardingAnswers) => void;
  /** Missing in the first step */
  onBack: (() => void) | undefined;
};

/** One screen of the wizard. It keeps what the learner chose until it is saved. */
export function OnboardingStep({
  step,
  timezone,
  current,
  total,
  isSaving,
  saveError,
  onSave,
  onBack,
}: OnboardingStepProps) {
  const translate = useTranslations('onboarding');
  const getProblemMessage = useAnswerProblemMessage();
  const getErrorMessage = useApiErrorMessage();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [answers, setAnswers] = useState<OnboardingAnswers>(() =>
    Object.fromEntries(step.questions.map(({ key, answer, suggestion }) => [key, answer ?? suggestion])),
  );
  const [foundProblems, setFoundProblems] = useState<{ path: string; code: string }[]>([]);
  const refusedFields = saveError instanceof ApiError ? saveError.fields : [];
  const problems = foundProblems.length > 0 ? foundProblems : refusedFields;
  const isOptional = step.questions.every(({ config }) => config.isOptional);

  // Each step is a new screen: the focus goes to its question, for the keyboard and screen readers
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  function save(): void {
    const filledAnswers = Object.fromEntries(
      Object.entries(answers).map(([key, values]) => [key, values.map((value) => value.trim()).filter(Boolean)]),
    );
    const newProblems = findAnswerProblems(step.questions, filledAnswers);

    setFoundProblems(newProblems);
    if (newProblems.length === 0) {
      onSave(filledAnswers);
    }
  }

  function skip(): void {
    onSave(Object.fromEntries(step.questions.map(({ key }) => [key, []])));
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="flex min-h-dvh flex-col"
    >
      <header className="flex items-center gap-4 border-b border-border bg-card px-4 py-3 md:px-6">
        <Button variant="ghost" size="small" aria-label={translate('back')} disabled={!onBack} onClick={onBack}>
          <ArrowLeft aria-hidden className="size-5" />
        </Button>
        <OnboardingProgress current={current} total={total} />
        <span aria-hidden className="text-small text-ink-soft tabular-nums">
          {current}/{total}
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:py-10">
        <div className="flex items-start gap-4">
          <Image
            src="/guides/01-maya.svg"
            loading="eager"
            alt=""
            width={64}
            height={64}
            className="size-16 rounded-pill bg-brand-tint max-sm:hidden"
          />
          <div>
            <h1 ref={headingRef} tabIndex={-1} className="text-h2 focus-visible:shadow-none sm:text-h1">
              {step.title}
            </h1>
            {step.description !== null && <p className="mt-2 text-ink-soft">{step.description}</p>}
          </div>
        </div>

        {saveError && refusedFields.length === 0 && (
          <Alert tone="danger">
            <strong className="block">{translate('saveError')}</strong>
            {getErrorMessage(saveError)}
          </Alert>
        )}

        {step.questions.map((question) => {
          const problem = problems.find(({ path }) => path === question.key);
          const errorId = problem && `${question.key}-error`;

          return (
            <div key={question.key} className="flex flex-col gap-2">
              <AnswerField
                question={question}
                values={answers[question.key] ?? []}
                errorId={errorId}
                timezone={timezone}
                onChange={(values) => {
                  setAnswers((current) => ({ ...current, [question.key]: values }));
                  setFoundProblems((current) => current.filter(({ path }) => path !== question.key));
                }}
              />
              {problem && (
                <p
                  id={errorId}
                  role="alert"
                  className="flex items-center gap-1.5 text-small font-semibold text-danger-text"
                >
                  <CircleAlert aria-hidden className="size-4 shrink-0" />
                  {getProblemMessage(question, problem.code)}
                </p>
              )}
            </div>
          );
        })}
      </main>

      <footer className="sticky bottom-0 border-t border-border bg-card">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-end gap-3 px-4 py-4">
          {isOptional && (
            <Button variant="ghost" size="large" disabled={isSaving} onClick={skip}>
              {translate('skip')}
            </Button>
          )}
          <Button type="submit" size="large" disabled={isSaving} className="max-sm:flex-1">
            {translate(getSubmitKey(isSaving, saveError !== null && refusedFields.length === 0))}
          </Button>
        </div>
      </footer>
    </form>
  );
}

function getSubmitKey(isSaving: boolean, hasFailed: boolean) {
  if (isSaving) {
    return 'saving';
  }

  return hasFailed ? 'retry' : 'continue';
}
