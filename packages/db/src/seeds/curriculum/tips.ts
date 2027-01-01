import { sql } from 'drizzle-orm';

import type { DatabaseExecutor } from '@unblock/db/client';
import { tips, type NewTip } from '@unblock/db/schema/curriculum/tips';

import type { Text } from './worlds/world-content.ts';

type TipSeed = {
  text: Text;
  /** From 0 (student) to 4 (lead). Everyone by default. */
  seniority?: readonly [min: number, max: number];
};

// KB 06 §6: soft skills for work in software, never code
const tipsByTheme: Record<string, readonly TipSeed[]> = {
  'first-day': [
    {
      text: [
        'Anota los nombres y roles de las personas que conoces el primer día. Saludar por el nombre ayuda.',
        'Write down the names and roles of the people you meet on day one. Saying hello by name helps.',
      ],
    },
    {
      text: [
        'Prepara tu presentación en tres partes: quién eres, qué haces y en qué puedes ayudar.',
        'Prepare your introduction in three parts: who you are, what you do and how you can help.',
      ],
    },
    {
      text: [
        'Las primeras semanas son para preguntar. Nadie espera que ya lo sepas todo.',
        'The first weeks are for asking questions. Nobody expects you to know everything.',
      ],
      seniority: [0, 2],
    },
    {
      text: [
        'Antes de proponer cambios, pregunta por qué las cosas se hacen así.',
        'Before you suggest changes, ask why things are done that way.',
      ],
      seniority: [2, 4],
    },
    {
      text: [
        'Guarda en un solo lugar los enlaces y accesos que te van dando.',
        'Keep the links and accesses that people give you in one place.',
      ],
    },
  ],
  'daily-standup': [
    {
      text: [
        'Un buen update de daily dura menos de un minuto: qué hiciste, qué harás y qué te bloquea.',
        'A good daily update takes under a minute: what you did, what you will do and what is blocking you.',
      ],
    },
    {
      text: [
        'Pide ayuda después de haber intentado algo, y cuenta qué intentaste.',
        'Ask for help after you have tried something, and say what you tried.',
      ],
    },
    {
      text: [
        'Si un tema necesita más de un minuto, propón hablarlo después del daily.',
        'If a topic needs more than a minute, suggest talking about it after the daily.',
      ],
    },
    {
      text: [
        'Avisa de un retraso en cuanto lo sospeches, no el día de la entrega.',
        'Tell people about a delay as soon as you suspect it, not on the delivery day.',
      ],
    },
    {
      text: [
        'Escribe tu update antes de la reunión: dos líneas bastan para hablar con calma.',
        'Write your update before the meeting: two lines are enough to speak calmly.',
      ],
      seniority: [0, 2],
    },
  ],
  'tickets-bugs': [
    {
      text: [
        'Un buen reporte responde tres cosas: qué hiciste, qué esperabas y qué pasó.',
        'A good report answers three things: what you did, what you expected and what happened.',
      ],
    },
    {
      text: [
        'Una captura o un video corto ahorra muchos mensajes.',
        'A screenshot or a short video saves many messages.',
      ],
    },
    {
      text: [
        'Describe el problema sin buscar culpables: "la página falla", no "rompiste la página".',
        'Describe the problem without blame: "the page fails", not "you broke the page".',
      ],
    },
    {
      text: [
        'Un ticket por problema. Dos errores en el mismo ticket se pierden.',
        'One ticket per problem. Two bugs in the same ticket get lost.',
      ],
    },
    {
      text: [
        'Cuando des una estimación, di también de qué depende.',
        'When you give an estimate, also say what it depends on.',
      ],
      seniority: [1, 4],
    },
  ],
  'slack-email': [
    {
      text: [
        'En chat asíncrono, escribe el mensaje completo de una vez; no solo "Hi" y esperar.',
        'In asynchronous chat, write the whole message at once; not just "Hi" and wait.',
      ],
    },
    {
      text: [
        'Pon lo que necesitas en la primera línea y el contexto después.',
        'Put what you need in the first line and the context after it.',
      ],
    },
    {
      text: [
        'Si pides algo, di para cuándo. "Cuando puedas" casi nunca llega.',
        'If you ask for something, say by when. "Whenever you can" almost never comes.',
      ],
    },
    {
      text: [
        'Si un hilo pasa de diez mensajes, propón una llamada corta y escribe el acuerdo.',
        'If a thread goes over ten messages, suggest a short call and write down the agreement.',
      ],
    },
    {
      text: [
        'Lee en voz alta un mensaje delicado antes de enviarlo. Así notas el tono.',
        'Read a delicate message out loud before you send it. That is how you notice the tone.',
      ],
    },
  ],
  'feedback-review': [
    {
      text: [
        'Al recibir feedback en un code review, agradece y pregunta si algo no queda claro; no lo tomes personal.',
        'When you get feedback in a code review, say thanks and ask if something is not clear; do not take it personally.',
      ],
    },
    {
      text: [
        'Una pregunta suena mejor que una orden: "¿Qué te parece si…?".',
        'A question sounds better than an order: "What do you think about…?".',
      ],
    },
    {
      text: ['Di también lo que está bien. Eso también enseña.', 'Say what is good too. That also teaches.'],
    },
    {
      text: [
        'Marca qué comentarios son obligatorios y cuáles son ideas.',
        'Make clear which comments are required and which are just ideas.',
      ],
      seniority: [2, 4],
    },
    {
      text: [
        'Si no estás de acuerdo, explica tu razón y ofrece una alternativa.',
        'If you disagree, explain your reason and offer an alternative.',
      ],
    },
  ],
  'client-meeting': [
    {
      text: [
        'Para decir "no" a un plazo, ofrece una alternativa: "I can deliver X by Friday, or the full feature next Wednesday".',
        'To say "no" to a deadline, offer an alternative: "I can deliver X by Friday, or the full feature next Wednesday".',
      ],
    },
    {
      text: [
        'Repite con tus palabras lo que entendiste antes de terminar la reunión.',
        'Repeat in your own words what you understood before the meeting ends.',
      ],
    },
    {
      text: [
        'No prometas una fecha en la llamada. Di cuándo vas a responder y cumple.',
        'Do not promise a date on the call. Say when you will answer, and do it.',
      ],
    },
    {
      text: [
        'Pregunta "¿para qué lo necesitas?". A veces la solución es otra.',
        'Ask "what do you need it for?". Sometimes the solution is a different one.',
      ],
    },
    {
      text: ['Envía los acuerdos por escrito el mismo día.', 'Send the agreements in writing on the same day.'],
    },
  ],
  'demo-presentation': [
    {
      text: [
        'Antes de una demo, prepara el caso feliz y ten un plan B si algo falla.',
        'Before a demo, prepare the happy path and have a plan B in case something fails.',
      ],
    },
    {
      text: [
        'Empieza por el problema que resuelves, no por los detalles técnicos.',
        'Start with the problem you solve, not with the technical details.',
      ],
    },
    {
      text: [
        'Cierra las notificaciones y las pestañas que no uses antes de compartir pantalla.',
        'Close notifications and the tabs you do not need before you share your screen.',
      ],
    },
    {
      text: [
        'Si no sabes una respuesta, dilo y cuenta cuándo la tendrás.',
        'If you do not know an answer, say so and tell people when you will have it.',
      ],
    },
    {
      text: [
        'Haz una pausa después de cada idea. El silencio le da tiempo a quien escucha.',
        'Pause after each idea. Silence gives your listeners time.',
      ],
    },
  ],
  'one-on-one': [
    {
      text: [
        'Lleva dos o tres temas a tu 1:1. La reunión es tuya, no solo de tu jefe.',
        'Bring two or three topics to your 1:1. The meeting is yours, not only your manager’s.',
      ],
    },
    {
      text: [
        'Anota tus logros cada semana. En la evaluación ya no los recordarás todos.',
        'Write down your achievements every week. At review time you will not remember them all.',
      ],
    },
    {
      text: [
        'Pide feedback sobre algo concreto: "¿Cómo estuvo mi demo del martes?".',
        'Ask for feedback about something specific: "How was my demo on Tuesday?".',
      ],
    },
    {
      text: [
        'Para hablar de dinero, lleva datos: lo que has logrado y cuánto paga el mercado.',
        'To talk about money, bring data: what you have achieved and what the market pays.',
      ],
      seniority: [1, 4],
    },
    {
      text: ['Cuenta los problemas cuando todavía son pequeños.', 'Talk about problems while they are still small.'],
    },
  ],
  incidents: [
    {
      text: [
        'En un incidente, primero avisa y después investiga.',
        'In an incident, tell people first and investigate after.',
      ],
    },
    {
      text: [
        'Separa lo que sabes de lo que crees: "We know…" y "We think…".',
        'Keep what you know apart from what you believe: "We know…" and "We think…".',
      ],
    },
    {
      text: [
        'Di cuándo llegará la próxima novedad, aunque todavía no haya solución.',
        'Say when the next update will come, even if there is no solution yet.',
      ],
    },
    {
      text: [
        'Después del incidente, busca qué falló en el proceso, no quién falló.',
        'After the incident, look for what failed in the process, not who failed.',
      ],
    },
    {
      text: [
        'Nombra a una sola persona para coordinar. Así las demás pueden concentrarse.',
        'Name only one person to coordinate. That way the others can focus.',
      ],
      seniority: [2, 4],
    },
  ],
  'job-interview': [
    {
      text: [
        'Cuenta tus ejemplos con STAR: situación, tarea, acción y resultado.',
        'Tell your examples with STAR: situation, task, action and result.',
      ],
    },
    {
      text: [
        'Di "yo hice" cuando fue tu trabajo, no siempre "hicimos".',
        'Say "I did" when it was your work, not always "we did".',
      ],
    },
    {
      text: [
        'Prepara dos preguntas para el final. Muestran interés de verdad.',
        'Prepare two questions for the end. They show real interest.',
      ],
    },
    {
      text: [
        'Si no entiendes una pregunta, pide que la repitan. Es mejor que adivinar.',
        'If you do not understand a question, ask people to repeat it. It is better than guessing.',
      ],
    },
    {
      text: [
        'Sin experiencia laboral, habla de proyectos de estudio: también cuentan.',
        'With no work experience, talk about study projects: they count too.',
      ],
      seniority: [0, 1],
    },
  ],
};

const tipSeeds: readonly NewTip[] = Object.entries(tipsByTheme).flatMap(([themeKey, themeTips]) =>
  themeTips.map(({ text: [textEs, textEn], seniority: [seniorityMin, seniorityMax] = [0, 4] }, index) => ({
    key: `${themeKey}.${(index + 1).toString()}`,
    themeKey,
    seniorityMin,
    seniorityMax,
    textEs,
    textEn,
    status: 'published',
  })),
);

/** Inserts or refreshes the professional tips. One that an admin edited is not touched. */
export async function seedTips(database: DatabaseExecutor): Promise<void> {
  await database
    .insert(tips)
    .values([...tipSeeds])
    .onConflictDoUpdate({
      target: tips.key,
      set: {
        seniorityMin: sql`excluded.seniority_min`,
        seniorityMax: sql`excluded.seniority_max`,
        textEs: sql`excluded.text_es`,
        textEn: sql`excluded.text_en`,
        updatedAt: sql`now()`,
      },
      setWhere: sql`${tips.updatedBy} is null
        and (${tips.seniorityMin}, ${tips.seniorityMax}, ${tips.textEs}, ${tips.textEn})
          is distinct from (excluded.seniority_min, excluded.seniority_max, excluded.text_es, excluded.text_en)`,
    });
}
