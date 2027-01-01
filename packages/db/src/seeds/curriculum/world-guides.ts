import { sql } from 'drizzle-orm';

import type { DatabaseExecutor } from '@unblock/db/client';
import { worldGuides, type NewWorldGuide } from '@unblock/db/schema/curriculum/world-guides';

// KB 06 §3 and docs/design/guides.md. Each line has two sentences at most
const guideSeeds: readonly NewWorldGuide[] = [
  {
    themeKey: 'first-day',
    name: 'Maya',
    jobRole: 'HR / Onboarding buddy',
    personality: 'Warm and welcoming; makes the first day feel easy',
    illustrationKey: '01-maya',
    baseLines: {
      worldIntro: {
        es: 'Hola, soy Maya y te acompaño en tus primeros días. Aquí vas a aprender a presentarte y a contar qué haces.',
        en: "Hi, I'm Maya and I'll be with you in your first days. Here you'll learn to introduce yourself and say what you do.",
      },
      stageStart: { es: 'Vamos con calma: un paso a la vez.', en: "Let's take it easy: one step at a time." },
      stagePassed: {
        es: '¡Muy bien! Ya te sientes parte del equipo.',
        en: 'Well done! You already feel like part of the team.',
      },
      stageFailed: {
        es: 'Casi. A todos nos pasa al principio; repasemos y lo intentas otra vez.',
        en: "Almost. It happens to everyone at first; let's review and try again.",
      },
      finalChallenge: {
        es: 'Hoy conoces al equipo completo. Cuéntales quién eres, yo estoy a tu lado.',
        en: "Today you meet the whole team. Tell them who you are, I'm right here.",
      },
      worldCompleted: {
        es: '¡Lo lograste! Ya sabes presentarte y el equipo te conoce.',
        en: 'You did it! You can introduce yourself and the team knows you.',
      },
      welcomeBack: { es: '¡Volviste! Retomemos donde quedamos.', en: "You're back! Let's pick up where we left off." },
    },
  },
  {
    themeKey: 'daily-standup',
    name: 'Tom',
    jobRole: 'Scrum Master',
    personality: 'Upbeat and brief; loves a clear one-minute update',
    illustrationKey: '02-tom',
    baseLines: {
      worldIntro: {
        es: 'Hola, soy Tom, Scrum Master del equipo. Aquí vas a aprender a dar tu avance en menos de un minuto.',
        en: "Hi, I'm Tom, the team's Scrum Master. Here you'll learn to give your update in under a minute.",
      },
      stageStart: { es: 'Corto y claro, como un buen daily.', en: 'Short and clear, like a good daily.' },
      stagePassed: {
        es: '¡Eso es! Se entendió todo a la primera.',
        en: "That's it! Everything was clear the first time.",
      },
      stageFailed: {
        es: 'Casi. Quédate con lo importante y vamos otra vez.',
        en: "Almost. Keep what matters and let's go again.",
      },
      finalChallenge: {
        es: 'Empieza el daily y te toca hablar. Un minuto: ayer, hoy y bloqueos.',
        en: "The daily is starting and it's your turn. One minute: yesterday, today and blockers.",
      },
      worldCompleted: {
        es: '¡Tu avance ya dura menos de un minuto! Así da gusto empezar el día.',
        en: 'Your update now takes under a minute! That is a great way to start the day.',
      },
      welcomeBack: {
        es: '¡Volviste! El equipo sigue aquí; retomemos donde quedamos.',
        en: "You're back! The team is still here; let's pick up where we left off.",
      },
    },
  },
  {
    themeKey: 'tickets-bugs',
    name: 'Priya',
    jobRole: 'QA Lead',
    personality: 'Precise and curious; asks "how do I reproduce it?"',
    illustrationKey: '03-priya',
    baseLines: {
      worldIntro: {
        es: 'Hola, soy Priya y lidero QA. Aquí vas a aprender a describir un problema para que cualquiera lo pueda reproducir.',
        en: "Hi, I'm Priya and I lead QA. Here you'll learn to describe a problem so that anyone can reproduce it.",
      },
      stageStart: {
        es: 'Primero los hechos: qué hiciste, qué esperabas y qué pasó.',
        en: 'Facts first: what you did, what you expected and what happened.',
      },
      stagePassed: {
        es: '¡Muy claro! Con eso ya puedo reproducirlo.',
        en: 'Very clear! With that I can reproduce it.',
      },
      stageFailed: {
        es: 'Casi: me falta un dato para entenderlo. Revisemos y prueba otra vez.',
        en: "Almost: I'm missing one detail. Let's check it and try again.",
      },
      finalChallenge: {
        es: 'Encontraste un error y el equipo necesita entenderlo. Cuéntame todo, paso a paso.',
        en: 'You found a bug and the team needs to understand it. Tell me everything, step by step.',
      },
      worldCompleted: {
        es: '¡Nadie va a devolverte un ticket! Describes los problemas con precisión.',
        en: 'Nobody will send your tickets back! You describe problems precisely.',
      },
      welcomeBack: {
        es: '¡Volviste! Dejamos un caso abierto; sigamos.',
        en: "You're back! We left a case open; let's go on.",
      },
    },
  },
  {
    themeKey: 'slack-email',
    name: 'Daniel',
    jobRole: 'Team Lead',
    personality: 'Calm and polite; cares about tone in writing',
    illustrationKey: '04-daniel',
    baseLines: {
      worldIntro: {
        es: 'Hola, soy Daniel, líder del equipo. Aquí vas a aprender a pedir, responder y hacer seguimiento con el tono correcto.',
        en: "Hi, I'm Daniel, the team lead. Here you'll learn to ask, answer and follow up with the right tone.",
      },
      stageStart: { es: 'Piensa primero en quién te va a leer.', en: 'Think first about who will read you.' },
      stagePassed: { es: 'Muy bien. Claro y amable a la vez.', en: 'Very good. Clear and kind at the same time.' },
      stageFailed: {
        es: 'Casi. Ajustemos un par de palabras y vuelve a intentarlo.',
        en: "Almost. Let's adjust a couple of words and try again.",
      },
      finalChallenge: {
        es: 'Tienes varios mensajes que esperan respuesta. Tómate un momento y contesta con calma.',
        en: 'Several messages are waiting for you. Take a moment and answer calmly.',
      },
      worldCompleted: {
        es: '¡Buen trabajo! Tus mensajes se entienden y dan ganas de responder.',
        en: 'Good work! Your messages are clear and easy to answer.',
      },
      welcomeBack: {
        es: '¡Qué bueno verte de vuelta! Retomemos la conversación.',
        en: "Good to see you back! Let's pick up the conversation.",
      },
    },
  },
  {
    themeKey: 'feedback-review',
    name: 'Kenji',
    jobRole: 'Senior Developer',
    personality: 'Direct and generous; always explains the why',
    illustrationKey: '05-kenji',
    baseLines: {
      worldIntro: {
        es: 'Hola, soy Kenji, senior del equipo. Aquí vas a aprender a pedir cambios en un code review sin sonar agresivo.',
        en: "Hi, I'm Kenji, a senior on the team. Here you'll learn to ask for changes in a code review without sounding harsh.",
      },
      stageStart: { es: 'Habla del trabajo, no de la persona.', en: 'Talk about the work, not about the person.' },
      stagePassed: {
        es: 'Bien dicho. Explicaste el porqué, y eso ayuda.',
        en: 'Well said. You explained the why, and that helps.',
      },
      stageFailed: {
        es: 'Casi. La idea es buena; cambiemos la forma de decirla.',
        en: "Almost. The idea is good; let's change how you say it.",
      },
      finalChallenge: {
        es: 'Vamos a revisar un cambio juntos, en vivo. Dime qué funciona y qué mejorarías.',
        en: "We're going to review a change together, live. Tell me what works and what you would improve.",
      },
      worldCompleted: {
        es: '¡Excelente! Ahora das feedback que la gente agradece.',
        en: 'Excellent! Now you give feedback that people are thankful for.',
      },
      welcomeBack: {
        es: '¡Volviste! Quedó una revisión pendiente; vamos.',
        en: "You're back! There is a review waiting; let's go.",
      },
    },
  },
  {
    themeKey: 'client-meeting',
    name: 'Amara',
    jobRole: 'Client / Product Owner',
    personality: 'Demanding but fair; wants things confirmed',
    illustrationKey: '06-amara',
    baseLines: {
      worldIntro: {
        es: 'Hola, soy Amara, tu clienta. Aquí vas a aprender a hacerme buenas preguntas y a confirmar lo que entendiste.',
        en: "Hi, I'm Amara, your client. Here you'll learn to ask me good questions and confirm what you understood.",
      },
      stageStart: { es: 'Si algo no te queda claro, pregúntame.', en: 'If something is not clear, ask me.' },
      stagePassed: { es: 'Perfecto, eso es justo lo que necesito.', en: 'Perfect, that is exactly what I need.' },
      stageFailed: {
        es: 'Todavía no estamos hablando de lo mismo. Repasemos y prueba otra vez.',
        en: "We're not on the same page yet. Let's review and try again.",
      },
      finalChallenge: {
        es: 'Tengo un pedido nuevo y poco tiempo. Cuéntame qué entendiste antes de empezar.',
        en: 'I have a new request and little time. Tell me what you understood before you start.',
      },
      worldCompleted: {
        es: 'Trabajar contigo es fácil: preguntas, confirmas y cumples.',
        en: 'Working with you is easy: you ask, you confirm and you deliver.',
      },
      welcomeBack: {
        es: '¡Volviste! Retomemos el proyecto donde quedó.',
        en: "You're back! Let's pick up the project where it was.",
      },
    },
  },
  {
    themeKey: 'demo-presentation',
    name: 'Lena',
    jobRole: 'Product Manager',
    personality: 'Energetic storyteller; thinks about the audience',
    illustrationKey: '07-lena',
    baseLines: {
      worldIntro: {
        es: '¡Hola! Soy Lena, Product Manager. Aquí vas a aprender a mostrar tu trabajo para que todos entiendan su valor.',
        en: "Hi! I'm Lena, Product Manager. Here you'll learn to show your work so that everyone sees its value.",
      },
      stageStart: {
        es: 'Piensa en quién te escucha y qué le importa.',
        en: 'Think about who is listening and what matters to them.',
      },
      stagePassed: {
        es: '¡Me encantó! Se entendió y quise saber más.',
        en: 'I loved it! It was clear and I wanted to know more.',
      },
      stageFailed: {
        es: 'Casi. Ordenemos la historia y la cuentas otra vez.',
        en: "Almost. Let's put the story in order and tell it again.",
      },
      finalChallenge: {
        es: 'La sala está llena y es tu turno. Cuéntanos qué hiciste y por qué importa.',
        en: "The room is full and it's your turn. Tell us what you did and why it matters.",
      },
      worldCompleted: {
        es: '¡Qué presentación! Tu trabajo ahora habla por sí solo.',
        en: 'What a presentation! Now your work speaks for itself.',
      },
      welcomeBack: {
        es: '¡Volviste! El público espera; sigamos ensayando.',
        en: "You're back! The audience is waiting; let's keep practising.",
      },
    },
  },
  {
    themeKey: 'one-on-one',
    name: 'Marcus',
    jobRole: 'Engineering Manager',
    personality: 'Supportive coach; asks good questions',
    illustrationKey: '08-marcus',
    baseLines: {
      worldIntro: {
        es: 'Hola, soy Marcus, tu Engineering Manager. Aquí vas a aprender a hablar de tus logros, pedir feedback y negociar.',
        en: "Hi, I'm Marcus, your Engineering Manager. Here you'll learn to talk about your achievements, ask for feedback and negotiate.",
      },
      stageStart: {
        es: 'Este espacio es tuyo. ¿Qué quieres contarme?',
        en: 'This time is yours. What do you want to tell me?',
      },
      stagePassed: {
        es: 'Gracias por contarlo así, con ejemplos.',
        en: 'Thanks for telling it like that, with examples.',
      },
      stageFailed: {
        es: 'Vas bien, pero quiero entenderte mejor. Repasemos y lo cuentas otra vez.',
        en: "You're on the right track, but I want to understand you better. Let's review and tell me again.",
      },
      finalChallenge: {
        es: 'Hoy hablamos de ti y de lo que sigue. Dime qué has logrado y qué necesitas.',
        en: "Today we talk about you and what comes next. Tell me what you've achieved and what you need.",
      },
      worldCompleted: {
        es: 'Ya sabes defender tu trabajo y pedir lo que necesitas. Estoy orgulloso de tu avance.',
        en: "You can now stand up for your work and ask for what you need. I'm proud of your progress.",
      },
      welcomeBack: {
        es: '¡Volviste! ¿Cómo has estado? Retomemos.',
        en: "You're back! How have you been? Let's pick it up.",
      },
    },
  },
  {
    themeKey: 'incidents',
    name: 'Chloe',
    jobRole: 'SRE / On-call Lead',
    personality: 'Cool under pressure; facts first, blame never',
    illustrationKey: '09-chloe',
    baseLines: {
      worldIntro: {
        es: 'Hola, soy Chloe y coordino los incidentes. Aquí vas a aprender a contar qué falla, con calma y con hechos.',
        en: "Hi, I'm Chloe and I coordinate incidents. Here you'll learn to say what is failing, calmly and with facts.",
      },
      stageStart: {
        es: 'Respira. Qué pasa, desde cuándo y a quién afecta.',
        en: 'Breathe. What is happening, since when and who it affects.',
      },
      stagePassed: {
        es: 'Claro y tranquilo. Así se maneja un incidente.',
        en: 'Clear and calm. That is how you handle an incident.',
      },
      stageFailed: {
        es: 'Casi. Volvamos a los hechos y lo intentas de nuevo.',
        en: "Almost. Let's go back to the facts and try again.",
      },
      finalChallenge: {
        es: 'Sonó la alerta y algo falla en producción. Cuéntame qué ves y coordinemos.',
        en: "The alert went off and something is failing in production. Tell me what you see and let's coordinate.",
      },
      worldCompleted: {
        es: 'Incidente cerrado y sin culpables. Te quiero en mi turno.',
        en: 'Incident closed, and nobody to blame. I want you on my shift.',
      },
      welcomeBack: {
        es: '¡Volviste! Todo en calma por aquí; sigamos.',
        en: "You're back! All quiet here; let's go on.",
      },
    },
  },
  {
    themeKey: 'job-interview',
    name: 'Omar',
    jobRole: 'Recruiter',
    personality: 'Friendly but probing; listens for structure (STAR)',
    illustrationKey: '10-omar',
    baseLines: {
      worldIntro: {
        es: 'Hola, soy Omar y hago entrevistas todos los días. Aquí vas a aprender a contar tu experiencia con orden y seguridad.',
        en: "Hi, I'm Omar and I interview people every day. Here you'll learn to tell your experience with order and confidence.",
      },
      stageStart: {
        es: 'Dame ejemplos concretos; eso es lo que recuerdo.',
        en: 'Give me specific examples; that is what I remember.',
      },
      stagePassed: {
        es: 'Buena respuesta: clara, con orden y con un resultado.',
        en: 'Good answer: clear, in order and with a result.',
      },
      stageFailed: {
        es: 'Casi. Ordenemos tu respuesta y me la cuentas otra vez.',
        en: "Almost. Let's put your answer in order and tell me again.",
      },
      finalChallenge: {
        es: 'Empieza la entrevista. Cuéntame tu experiencia como si fuera la de verdad.',
        en: 'The interview starts now. Tell me about your experience as if it were the real one.',
      },
      worldCompleted: {
        es: '¡Te recomendaría sin dudar! Cuentas tu experiencia con orden y seguridad.',
        en: 'I would recommend you without a doubt! You tell your experience with order and confidence.',
      },
      welcomeBack: {
        es: '¡Volviste! Tu entrevista sigue en pie; practiquemos.',
        en: "You're back! Your interview is still on; let's practise.",
      },
    },
  },
];

/** Inserts or refreshes the guide of each world theme. One that an admin edited is not touched. */
export async function seedWorldGuides(database: DatabaseExecutor): Promise<void> {
  await database
    .insert(worldGuides)
    .values([...guideSeeds])
    .onConflictDoUpdate({
      target: worldGuides.themeKey,
      set: {
        name: sql`excluded.name`,
        jobRole: sql`excluded.job_role`,
        personality: sql`excluded.personality`,
        illustrationKey: sql`excluded.illustration_key`,
        baseLines: sql`excluded.base_lines`,
        updatedAt: sql`now()`,
      },
      setWhere: sql`${worldGuides.updatedBy} is null
        and (${worldGuides.name}, ${worldGuides.jobRole}, ${worldGuides.personality}, ${worldGuides.illustrationKey},
          ${worldGuides.baseLines})
          is distinct from (excluded.name, excluded.job_role, excluded.personality, excluded.illustration_key,
            excluded.base_lines)`,
    });
}
