import { clientMeeting } from './worlds/client-meeting.ts';
import { dailyStandup } from './worlds/daily-standup.ts';
import { demoPresentation } from './worlds/demo-presentation.ts';
import { feedbackReview } from './worlds/feedback-review.ts';
import { firstDay } from './worlds/first-day.ts';
import { incidents } from './worlds/incidents.ts';
import { jobInterview } from './worlds/job-interview.ts';
import { oneOnOne } from './worlds/one-on-one.ts';
import { slackEmail } from './worlds/slack-email.ts';
import { ticketsBugs } from './worlds/tickets-bugs.ts';
import type { Text, WorldContent } from './worlds/world-content.ts';

type WorldTheme = {
  key: string;
  name: string;
  description: Text;
  illustrationKey: string;
  content: WorldContent;
};

/** KB 06 §2, in the order of the map before the goals of each learner move it. */
export const worldThemes: readonly WorldTheme[] = [
  {
    key: 'first-day',
    name: 'First Day',
    description: ['Preséntate y cuenta qué haces y con qué.', 'Introduce yourself and say what you do and with what.'],
    illustrationKey: '01-first-day',
    content: firstDay,
  },
  {
    key: 'daily-standup',
    name: 'Daily Standup',
    description: [
      'Da tu avance en menos de un minuto y di qué te bloquea.',
      'Give your update in under a minute and say what is blocking you.',
    ],
    illustrationKey: '02-daily-standup',
    content: dailyStandup,
  },
  {
    key: 'tickets-bugs',
    name: 'Tickets & Bugs',
    description: [
      'Describe un problema para que cualquiera lo pueda reproducir.',
      'Describe a problem so that anyone can reproduce it.',
    ],
    illustrationKey: '03-tickets-bugs',
    content: ticketsBugs,
  },
  {
    key: 'slack-email',
    name: 'Slack & Email',
    description: [
      'Pide, responde y haz seguimiento con el tono correcto.',
      'Ask, answer and follow up with the right tone.',
    ],
    illustrationKey: '04-slack-email',
    content: slackEmail,
  },
  {
    key: 'feedback-review',
    name: 'Feedback & Code Review',
    description: [
      'Sugiere un cambio sin sonar agresivo y acepta feedback.',
      'Suggest a change without sounding harsh and accept feedback.',
    ],
    illustrationKey: '05-feedback-review',
    content: feedbackReview,
  },
  {
    key: 'client-meeting',
    name: 'Client Meeting',
    description: [
      'Haz buenas preguntas y confirma lo que entendiste.',
      'Ask good questions and confirm what you understood.',
    ],
    illustrationKey: '06-client-meeting',
    content: clientMeeting,
  },
  {
    key: 'demo-presentation',
    name: 'Demo & Presentation',
    description: ['Muestra tu trabajo y maneja las preguntas.', 'Show your work and handle the questions.'],
    illustrationKey: '07-demo-presentation',
    content: demoPresentation,
  },
  {
    key: 'one-on-one',
    name: '1:1 & Career',
    description: [
      'Habla de tus logros, pide feedback y negocia.',
      'Talk about your achievements, ask for feedback and negotiate.',
    ],
    illustrationKey: '08-one-on-one',
    content: oneOnOne,
  },
  {
    key: 'incidents',
    name: 'Incidents',
    description: [
      'Comunica un incidente con calma y cuenta cómo se resolvió.',
      'Communicate an incident calmly and say how it was solved.',
    ],
    illustrationKey: '09-incidents',
    content: incidents,
  },
  {
    key: 'job-interview',
    name: 'Job Interview',
    description: [
      'Cuenta tu experiencia con el método STAR y responde con seguridad.',
      'Tell your experience with the STAR method and answer with confidence.',
    ],
    illustrationKey: '10-job-interview',
    content: jobInterview,
  },
];
