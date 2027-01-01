import type { OnboardingAnswers } from '@unblock/contracts/onboarding/onboarding';

type ProfileAnswers = Partial<{
  displayName: string | null;
  birthDate: string | null;
  country: string | null;
  role: string | null;
  seniority: string | null;
  stack: string[];
  goals: string[];
  contexts: string[];
  struggles: string[];
  speakingFeeling: string | null;
  targetReason: string | null;
  targetDate: string | null;
  dailyMinutes: number | null;
  reminderTime: string | null;
}>;

/**
 * Columns of the profile that the answers of a step fill (KB 03 §3). `about_me` stays only as an answer, and the
 * sliders are projected when the onboarding ends.
 */
export function projectAnswers(answers: OnboardingAnswers): ProfileAnswers {
  return Object.entries(answers).reduce<ProfileAnswers>(
    (profile, [key, values]) => ({ ...profile, ...projectAnswer(key, values) }),
    {},
  );
}

function projectAnswer(key: string, values: string[]): ProfileAnswers {
  const value = values[0] ?? null;

  switch (key) {
    case 'display_name':
      return { displayName: value };
    case 'birth_date':
      return { birthDate: value };
    case 'country':
      return { country: value };
    case 'role':
      return { role: value };
    case 'seniority':
      return { seniority: value };
    case 'stack':
      return { stack: values };
    case 'goals':
      return { goals: values };
    case 'contexts':
      return { contexts: values };
    case 'struggles':
      return { struggles: values };
    case 'speaking_feeling':
      return { speakingFeeling: value };
    case 'target_reason':
      return { targetReason: value };
    case 'target_date':
      return { targetDate: value };
    case 'daily_minutes':
      return { dailyMinutes: value === null ? null : Number(value) };
    case 'reminder_time':
      return { reminderTime: value };
    default:
      return {};
  }
}
