import { sql } from 'drizzle-orm';

import type { DatabaseExecutor } from '@unblock/db/client';
import { onboardingOptions, type NewOnboardingOption } from '@unblock/db/schema/onboarding/onboarding-options';

import { stackByRole } from './stack-by-role.ts';

type OptionSeed = Omit<NewOnboardingOption, 'questionKey' | 'sortOrder'>;

// KB 03 §3: countries where Spanish is an official language, and Puerto Rico
const countries: readonly OptionSeed[] = [
  country('CO', 'Colombia'),
  country('MX', 'México', 'Mexico'),
  country('AR', 'Argentina'),
  country('PE', 'Perú', 'Peru'),
  country('CL', 'Chile'),
  country('ES', 'España', 'Spain'),
  country('BO', 'Bolivia'),
  country('CR', 'Costa Rica'),
  country('CU', 'Cuba'),
  country('EC', 'Ecuador'),
  country('SV', 'El Salvador'),
  country('GT', 'Guatemala'),
  country('GQ', 'Guinea Ecuatorial', 'Equatorial Guinea'),
  country('HN', 'Honduras'),
  country('NI', 'Nicaragua'),
  country('PA', 'Panamá', 'Panama'),
  country('PY', 'Paraguay'),
  country('PR', 'Puerto Rico'),
  country('DO', 'República Dominicana', 'Dominican Republic'),
  country('UY', 'Uruguay'),
  country('VE', 'Venezuela'),
  option('other', '🌎', 'Otro', 'Other'),
];

const roles: readonly OptionSeed[] = [
  option('frontend', '🎨', 'Frontend', 'Frontend'),
  option('backend', '⚙️', 'Backend', 'Backend'),
  option('fullstack', '🧩', 'Fullstack', 'Fullstack'),
  option('mobile', '📱', 'Mobile', 'Mobile'),
  option('qa', '🔍', 'QA', 'QA'),
  option('data', '📊', 'Data / BI', 'Data / BI'),
  option('devops', '☁️', 'DevOps / Cloud', 'DevOps / Cloud'),
  option('requirements_analyst', '📝', 'Analista de requerimientos', 'Requirements analyst'),
  option('support', '🎧', 'Soporte', 'Support'),
  option('implementer', '🛠️', 'Implementador', 'Implementation specialist'),
  option('pm_scrum', '📋', 'PM / Scrum', 'PM / Scrum'),
  option('ux_ui', '✏️', 'UX / UI', 'UX / UI'),
  option('student', '🎓', 'Estudiante', 'Student'),
  option('other', '💼', 'Otro', 'Other'),
];

const seniorities: readonly OptionSeed[] = [
  option('student', '🎓', 'Estudiante', 'Student'),
  { ...option('junior', '🌱', 'Junior', 'Junior'), descriptionEs: '0–2 años', descriptionEn: '0–2 years' },
  { ...option('semi_senior', '🚀', 'Semi-senior', 'Mid-level'), descriptionEs: '2–5 años', descriptionEn: '2–5 years' },
  { ...option('senior', '⭐', 'Senior', 'Senior'), descriptionEs: '5+ años', descriptionEn: '5+ years' },
  option('lead', '🧭', 'Lead', 'Lead'),
];

const goals: readonly OptionSeed[] = [
  option('remote_job', '🌍', 'Conseguir trabajo remoto', 'Get a remote job'),
  option('interviews', '🎤', 'Pasar entrevistas', 'Pass interviews'),
  option('current_job', '💻', 'Desenvolverme en mi trabajo actual', 'Do well in my current job'),
  option('promotion', '📈', 'Ascender', 'Get promoted'),
  option('documentation', '📚', 'Leer documentación', 'Read documentation'),
  option('clients', '🤝', 'Hablar con clientes', 'Talk to clients'),
  option('other', '✨', 'Otro', 'Other'),
];

const contexts: readonly OptionSeed[] = [
  option('team_meetings', null, 'Dailies y reuniones de equipo', 'Dailies and team meetings'),
  option('chat', null, 'Chat (Slack / Teams)', 'Chat (Slack / Teams)'),
  option('email', null, 'Correos', 'Emails'),
  option('code_review', null, 'Code review / feedback', 'Code review / feedback'),
  option('client_meetings', null, 'Reuniones con clientes', 'Client meetings'),
  option('presentations', null, 'Presentaciones y demos', 'Presentations and demos'),
  option('interviews', null, 'Entrevistas', 'Interviews'),
  option('documentation', null, 'Documentación', 'Documentation'),
];

const struggles: readonly OptionSeed[] = [
  option('listening', null, 'Entender cuando me hablan', 'Understanding when people talk to me'),
  option('speaking', null, 'Hablar sin bloquearme', 'Speaking without freezing'),
  option('writing', null, 'Escribir correctamente', 'Writing correctly'),
  option('vocabulary', null, 'Vocabulario', 'Vocabulary'),
  option('pronunciation', null, 'Pronunciación', 'Pronunciation'),
  option('grammar', null, 'Gramática', 'Grammar'),
];

const speakingFeelings: readonly OptionSeed[] = [
  option('confident', '😎', 'Con confianza', 'Confident'),
  option('good', '🙂', 'Bien, con algunos errores', 'Fine, with some mistakes'),
  option('nervous', '😰', 'Nervioso', 'Nervous'),
  option('blocked', '🥶', 'Me bloqueo', 'I freeze'),
];

const targetReasons: readonly OptionSeed[] = [
  option('interview', '🎤', 'Entrevista', 'Interview'),
  option('evaluation', '📋', 'Evaluación', 'Evaluation'),
  option('trip', '✈️', 'Viaje', 'Trip'),
];

const dailyMinutes: readonly OptionSeed[] = ['5', '10', '20', '30'].map((minutes) =>
  option(minutes, null, `${minutes} min`, `${minutes} min`),
);

// KB 03 §4. The label is the short version that the scale shows
const listeningLevels: readonly OptionSeed[] = [
  level('1', 'Palabras sueltas', 'Entiendo palabras sueltas', 'Single words', 'I understand single words'),
  level(
    '2',
    'Frases lentas',
    'Entiendo frases lentas y claras',
    'Slow sentences',
    'I understand slow, clear sentences',
  ),
  level(
    '3',
    'Conversación clara',
    'Sigo una conversación de trabajo si es clara',
    'Clear conversation',
    'I follow a work conversation if it is clear',
  ),
  level(
    '4',
    'Reuniones con acentos',
    'Entiendo reuniones con algunos acentos',
    'Meetings with accents',
    'I understand meetings with some accents',
  ),
  level(
    '5',
    'Casi todo',
    'Entiendo casi todo, incluso rápido',
    'Almost everything',
    'I understand almost everything, even when it is fast',
  ),
];

const speakingLevels: readonly OptionSeed[] = [
  level('1', 'Frases básicas', 'Digo frases muy básicas', 'Basic phrases', 'I say very basic phrases'),
  level(
    '2',
    'Me presento',
    'Me presento y respondo preguntas simples',
    'I introduce myself',
    'I introduce myself and answer simple questions',
  ),
  level(
    '3',
    'Explico mi trabajo',
    'Explico mi trabajo, aunque me enredo',
    'I explain my work',
    'I explain my work, although I get tangled up',
  ),
  level(
    '4',
    'Reuniones con fluidez',
    'Participo en reuniones con fluidez',
    'Fluent in meetings',
    'I take part in meetings fluently',
  ),
  level(
    '5',
    'Con soltura',
    'Hablo con soltura sobre casi cualquier tema',
    'With ease',
    'I speak with ease about almost any topic',
  ),
];

const readingLevels: readonly OptionSeed[] = [
  level('1', 'Palabras sueltas', 'Entiendo palabras sueltas', 'Single words', 'I understand single words'),
  level('2', 'Textos cortos', 'Entiendo textos cortos y simples', 'Short texts', 'I understand short, simple texts'),
  level(
    '3',
    'Correos y tickets',
    'Entiendo correos y tickets',
    'Emails and tickets',
    'I understand emails and tickets',
  ),
  level(
    '4',
    'Documentación',
    'Leo documentación sin problema',
    'Documentation',
    'I read documentation without trouble',
  ),
  level('5', 'Cualquier cosa', 'Leo cualquier cosa', 'Anything', 'I read anything'),
];

const writingLevels: readonly OptionSeed[] = [
  level(
    '1',
    'Palabras y frases',
    'Escribo palabras y frases cortas',
    'Words and phrases',
    'I write words and short phrases',
  ),
  level(
    '2',
    'Mensajes con errores',
    'Escribo mensajes cortos con errores',
    'Messages with mistakes',
    'I write short messages with mistakes',
  ),
  level('3', 'Correos simples', 'Escribo correos simples de trabajo', 'Simple emails', 'I write simple work emails'),
  level(
    '4',
    'Claro, pocos errores',
    'Escribo con claridad y pocos errores',
    'Clear, few mistakes',
    'I write clearly, with few mistakes',
  ),
  level(
    '5',
    'Estilo profesional',
    'Escribo con estilo profesional',
    'Professional style',
    'I write in a professional style',
  ),
];

const optionsByQuestion = {
  country: countries,
  role: roles,
  seniority: seniorities,
  stack: listStackOptions(),
  goals,
  contexts,
  struggles,
  speaking_feeling: speakingFeelings,
  self_level_listening: listeningLevels,
  self_level_speaking: speakingLevels,
  self_level_reading: readingLevels,
  self_level_writing: writingLevels,
  target_reason: targetReasons,
  daily_minutes: dailyMinutes,
};

export const onboardingOptionSeeds: readonly NewOnboardingOption[] = Object.entries(optionsByQuestion).flatMap(
  ([questionKey, options]) => options.map((seed, index) => ({ ...seed, questionKey, sortOrder: index + 1 })),
);

/** Inserts or refreshes every option. One that an admin edited is not touched. */
export async function seedOnboardingOptions(database: DatabaseExecutor): Promise<void> {
  await database
    .insert(onboardingOptions)
    .values([...onboardingOptionSeeds])
    .onConflictDoUpdate({
      target: [onboardingOptions.questionKey, onboardingOptions.value],
      set: {
        sortOrder: sql`excluded.sort_order`,
        labelEs: sql`excluded.label_es`,
        labelEn: sql`excluded.label_en`,
        descriptionEs: sql`excluded.description_es`,
        descriptionEn: sql`excluded.description_en`,
        icon: sql`excluded.icon`,
        roles: sql`excluded.roles`,
      },
      setWhere: sql`${onboardingOptions.updatedBy} is null`,
    });
}

/** One option per tool, with the roles that see it. The name is also the value: the exercises use it as it is. */
function listStackOptions(): OptionSeed[] {
  const tools = new Set(Object.values(stackByRole).flat());

  return [...tools].map((tool) => ({
    ...option(tool, null, tool, tool),
    roles: Object.keys(stackByRole).filter((role) => stackByRole[role]?.includes(tool)),
  }));
}

function option(value: string, icon: string | null, labelEs: string, labelEn: string): OptionSeed {
  return { value, icon, labelEs, labelEn };
}

function country(code: string, nameEs: string, nameEn = nameEs): OptionSeed {
  // The flag of a country is its code written with regional indicator letters
  const flag = String.fromCodePoint(...Array.from(code, (letter) => 0x1f1a5 + letter.charCodeAt(0)));

  return option(code, flag, nameEs, nameEn);
}

function level(
  value: string,
  labelEs: string,
  descriptionEs: string,
  labelEn: string,
  descriptionEn: string,
): OptionSeed {
  return { ...option(value, null, labelEs, labelEn), descriptionEs, descriptionEn };
}
