// @vitest-environment jsdom
import type {
  OnboardingQuestionResponse,
  OnboardingResponse,
  OnboardingStepResponse,
} from '@unblock/contracts/onboarding/onboarding';
import { cleanup, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { completeOnboarding, getOnboarding, saveOnboardingStep } from '@/modules/onboarding/apis/onboardingApi';
import { ApiError } from '@/shared/api/ApiError';
import { getQueryClient } from '@/shared/api/getQueryClient';
import { renderScreen } from '@/testing/renderScreen';

import { OnboardingScreen } from './OnboardingScreen';

vi.mock('@/modules/onboarding/apis/onboardingApi');
vi.mock('@/modules/auth/hooks/useSignOut', () => ({ useSignOut: () => ({ isPending: false, mutate: vi.fn() }) }));

afterEach(() => {
  cleanup();
  getQueryClient().clear();
  vi.resetAllMocks();
});

function buildQuestion(question: Partial<OnboardingQuestionResponse>): OnboardingQuestionResponse {
  return {
    key: 'question',
    type: 'single',
    label: 'Pregunta',
    options: [],
    answer: null,
    suggestion: [],
    ...question,
    config: { isOptional: false, min: null, max: null, dates: null, ...question.config },
  };
}

function buildOptions(...values: string[]) {
  return values.map((value) => ({ value, label: value, description: null, icon: null }));
}

const nameStep: OnboardingStepResponse = {
  step: 1,
  title: '¿Cómo quieres que te llamemos?',
  description: null,
  questions: [
    buildQuestion({
      key: 'display_name',
      type: 'open',
      label: 'Nombre',
      config: { isOptional: false, min: 2, max: 30, dates: null },
      suggestion: ['Ana'],
    }),
  ],
};
const roleStep: OnboardingStepResponse = {
  step: 2,
  title: '¿Cuál es tu rol?',
  description: null,
  questions: [buildQuestion({ key: 'role', label: 'Rol', options: buildOptions('Backend', 'QA') })],
};

function withAnswer(step: OnboardingStepResponse, answer: string[]): OnboardingStepResponse {
  return { ...step, questions: step.questions.map((question) => ({ ...question, answer })) };
}

async function openScreen(onboarding: Partial<OnboardingResponse>): Promise<void> {
  const steps = onboarding.steps ?? [nameStep, roleStep];
  const answered = { steps, currentStep: steps[0]?.step ?? null, timezone: 'America/Bogota', ...onboarding };

  vi.mocked(getOnboarding).mockResolvedValue(answered);
  vi.mocked(saveOnboardingStep).mockResolvedValue(answered);
  renderScreen(
    <Suspense>
      <OnboardingScreen />
    </Suspense>,
  );
  await screen.findByRole('heading', { level: 1 });
}

/** One question alone, so saving it also ends the onboarding. */
async function openQuestion(question: Partial<OnboardingQuestionResponse>): Promise<void> {
  await openScreen({ steps: [{ step: 1, title: 'Título', description: null, questions: [buildQuestion(question)] }] });
}

async function clickContinue(): Promise<void> {
  await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
}

describe('OnboardingScreen', () => {
  it('saves the suggested answer and moves the focus to the next question', async () => {
    await openScreen({});
    expect(screen.getByLabelText('Nombre')).toHaveProperty('value', 'Ana');

    await clickContinue();

    const heading = await screen.findByRole('heading', { name: '¿Cuál es tu rol?' });
    expect(saveOnboardingStep).toHaveBeenCalledWith(1, { display_name: ['Ana'] });
    expect(completeOnboarding).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(heading);
  });

  it('goes back to the previous question', async () => {
    await openScreen({});
    await clickContinue();
    await screen.findByRole('heading', { name: '¿Cuál es tu rol?' });

    await userEvent.click(screen.getByRole('button', { name: 'Atrás' }));

    expect(screen.getByRole('heading', { name: '¿Cómo quieres que te llamemos?' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Atrás' })).toHaveProperty('disabled', true);
  });

  it('greets who comes back and continues at the pending question', async () => {
    await openScreen({ steps: [withAnswer(nameStep, ['Cami']), roleStep], currentStep: 2 });
    expect(screen.getByRole('heading', { name: '¡Volviste, Cami!' })).toBeTruthy();
    expect(screen.getByText(/pregunta 2 de 2/)).toBeTruthy();

    await userEvent.click(screen.getByRole('button', { name: 'Seguir' }));

    expect(screen.getByRole('heading', { name: '¿Cuál es tu rol?' })).toBeTruthy();
  });

  it('ends the onboarding with the last answer', async () => {
    await openScreen({ steps: [withAnswer(nameStep, ['Cami']), roleStep], currentStep: 2 });
    await userEvent.click(screen.getByRole('button', { name: 'Seguir' }));
    await userEvent.click(screen.getByRole('radio', { name: 'QA' }));
    await clickContinue();

    expect(await screen.findByRole('heading', { name: '¡Listo, Cami!' })).toBeTruthy();
    expect(saveOnboardingStep).toHaveBeenCalledWith(2, { role: ['QA'] });
    expect(completeOnboarding).toHaveBeenCalledOnce();
  });

  it('keeps the choice when it could not be saved, and tries again', async () => {
    await openScreen({ steps: [roleStep] });
    vi.mocked(saveOnboardingStep).mockRejectedValueOnce(new ApiError({ status: 500, code: 'server.internal' }));
    await userEvent.click(screen.getByRole('radio', { name: 'QA' }));
    await clickContinue();

    expect(await screen.findByText(/Tu selección sigue aquí/)).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'QA' })).toHaveProperty('checked', true);
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByRole('heading', { name: /¡Listo/ })).toBeTruthy();
  });

  it('shows the friendly message to someone under 18', async () => {
    await openScreen({});
    vi.mocked(saveOnboardingStep).mockRejectedValue(new ApiError({ status: 403, code: 'onboarding.underage' }));
    await clickContinue();

    expect(await screen.findByText('Por ahora la app es solo para mayores de 18')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Salir' })).toBeTruthy();
  });
});

describe('each type of question', () => {
  it('single: asks for an option before continuing', async () => {
    await openQuestion({ key: 'role', options: buildOptions('QA') });
    await clickContinue();

    expect(screen.getByRole('alert').textContent).toBe('Elige una opción para continuar.');
    expect(saveOnboardingStep).not.toHaveBeenCalled();
  });

  it('multi: stops at the maximum and lets a choice go', async () => {
    const config = { isOptional: false, min: 1, max: 2, dates: null };
    await openQuestion({ key: 'goals', type: 'multi', config, options: buildOptions('A', 'B', 'C') });
    await userEvent.click(screen.getByRole('checkbox', { name: 'A' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'B' }));
    expect(screen.getByRole('checkbox', { name: 'C' })).toHaveProperty('disabled', true);

    await userEvent.click(screen.getByRole('checkbox', { name: 'A' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'C' }));
    await clickContinue();

    expect(saveOnboardingStep).toHaveBeenCalledWith(1, { goals: ['B', 'C'] });
  });

  it('open: says how long the text has to be', async () => {
    const config = { isOptional: false, min: 20, max: 600, dates: null };
    await openQuestion({ key: 'about_me', type: 'open', label: 'Sobre ti', config });
    await userEvent.type(screen.getByLabelText('Sobre ti'), 'Hi!');
    await clickContinue();

    expect(screen.getByRole('alert').textContent).toBe('Escribe al menos 20 caracteres.');
  });

  it('open: an optional question can be skipped', async () => {
    const config = { isOptional: true, min: 20, max: 600, dates: null };
    await openQuestion({ key: 'about_me', type: 'open', config });
    await userEvent.click(screen.getByRole('button', { name: 'Saltar' }));

    expect(saveOnboardingStep).toHaveBeenCalledWith(1, { about_me: [] });
  });

  it('slider: explains the chosen point', async () => {
    const options = [{ value: '3', label: 'Me defiendo', description: 'Sigo una reunión conocida.', icon: null }];
    await openQuestion({ key: 'self_level_listening', type: 'slider', label: 'Escuchar', options });
    await userEvent.click(screen.getByRole('radio', { name: /Me defiendo/ }));

    expect(screen.getByText('Sigo una reunión conocida.')).toBeTruthy();
    await clickContinue();
    expect(saveOnboardingStep).toHaveBeenCalledWith(1, { self_level_listening: ['3'] });
  });

  it('date: a past date is complete only with its three parts', async () => {
    const config = { isOptional: false, min: null, max: null, dates: 'past' as const };
    await openQuestion({ key: 'birth_date', type: 'date', config });
    await userEvent.selectOptions(screen.getByLabelText('Día'), '14');
    await userEvent.selectOptions(screen.getByLabelText('Mes'), 'marzo');
    await clickContinue();
    expect(screen.getByRole('alert').textContent).toBe('Completa la fecha para continuar.');

    await userEvent.selectOptions(screen.getByLabelText('Año'), '1996');
    await clickContinue();

    expect(saveOnboardingStep).toHaveBeenCalledWith(1, { birth_date: ['1996-03-14'] });
  });

  it('time: starts with the suggested hour and names the timezone', async () => {
    await openQuestion({ key: 'reminder_time', type: 'time', label: 'Hora', suggestion: ['19:30'] });

    expect(screen.getByLabelText('Hora')).toHaveProperty('value', '19:30');
    expect(screen.getByText(/Colombia/)).toBeTruthy();
    await clickContinue();
    expect(saveOnboardingStep).toHaveBeenCalledWith(1, { reminder_time: ['19:30'] });
  });
});
