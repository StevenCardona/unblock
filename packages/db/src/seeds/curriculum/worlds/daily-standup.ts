import type { WorldContent } from './world-content.ts';

export const dailyStandup: WorldContent = {
  A1: {
    stages: [
      ['Di en qué trabajas hoy', 'Say what you are working on today'],
      ['Lee el tablero del equipo', "Read the team's board"],
      ['Di si terminaste una tarea', 'Say if you finished a task'],
      ['Escribe tu avance en una frase', 'Write your progress in one sentence'],
      ['Di que necesitas ayuda', 'Say that you need help'],
    ],
    finalChallenge: ['Tu primer daily', 'Your first daily'],
    canDos: {
      L: [
        ['Puedo reconocer en qué tarea trabaja cada persona', 'I can recognise which task each person is working on'],
        ['Puedo entender si una tarea está lista o no', 'I can understand if a task is done or not'],
        ['Puedo entender cuando alguien dice que necesita ayuda', 'I can understand when someone says they need help'],
      ],
      S: [
        ['Puedo decir en qué trabajo hoy con una frase', 'I can say what I am working on today in one sentence'],
        ['Puedo decir si mi tarea está lista o sigue en curso', 'I can say if my task is done or still in progress'],
        ['Puedo decir que tengo un problema y pedir ayuda', 'I can say that I have a problem and ask for help'],
      ],
      R: [
        [
          'Puedo entender las columnas y los estados de un tablero',
          'I can understand the columns and statuses of a board',
        ],
        ['Puedo entender el título de una tarea corta', 'I can understand the title of a short task'],
        ['Puedo entender un avance de dos o tres frases', 'I can understand an update of two or three sentences'],
      ],
      W: [
        ['Puedo escribir el estado de mi tarea con pocas palabras', 'I can write the status of my task in a few words'],
        ['Puedo escribir mi plan de hoy en una frase', 'I can write my plan for today in one sentence'],
        ['Puedo escribir qué hago hoy y qué me falta', 'I can write what I am doing today and what is missing'],
      ],
    },
  },
  A2: {
    stages: [
      ['Di qué hiciste ayer', 'Say what you did yesterday'],
      ['Escribe tu daily en el chat', 'Write your daily in the chat'],
      ['Cuenta tu plan de hoy', 'Share your plan for today'],
      ['Avisa de un retraso por escrito', 'Report a delay in writing'],
      ['Di que estás bloqueado y por qué', 'Say that you are blocked and why'],
    ],
    finalChallenge: ['Un daily en menos de un minuto', 'A daily in under a minute'],
    canDos: {
      L: [
        ['Puedo entender qué hizo ayer un compañero', 'I can understand what a teammate did yesterday'],
        ['Puedo entender los planes del día de cada persona', "I can understand each person's plans for the day"],
        [
          'Puedo entender qué bloquea a alguien y qué necesita',
          'I can understand what is blocking someone and what they need',
        ],
      ],
      S: [
        ['Puedo contar lo que hice ayer con verbos en pasado', 'I can say what I did yesterday with verbs in the past'],
        [
          'Puedo contar lo que voy a hacer hoy y en qué orden',
          'I can say what I am going to do today and in what order',
        ],
        ['Puedo decir qué me bloquea, por qué y qué necesito', 'I can say what is blocking me, why and what I need'],
      ],
      R: [
        [
          'Puedo entender los avances que el equipo escribe en el chat',
          'I can understand the updates that the team writes in the chat',
        ],
        [
          'Puedo entender un aviso corto sobre un cambio de prioridad',
          'I can understand a short notice about a change of priority',
        ],
        [
          'Puedo entender el resumen de un daily y encontrar mis tareas',
          'I can understand the summary of a daily and find my tasks',
        ],
      ],
      W: [
        ['Puedo escribir mi daily: ayer, hoy y bloqueos', 'I can write my daily: yesterday, today and blockers'],
        ['Puedo avisar de un retraso y dar el motivo', 'I can report a delay and give the reason'],
        [
          'Puedo escribir un bloqueo de forma clara y pedir ayuda a alguien concreto',
          'I can write a clear blocker and ask a specific person for help',
        ],
      ],
    },
  },
  B1: {
    stages: [
      ['Resume tu avance con lo importante', 'Sum up your progress with what matters'],
      ['Escribe un avance que todos entiendan', 'Write an update that everyone understands'],
      ['Explica por qué algo tardó más', 'Explain why something took longer'],
      ['Negocia una prioridad por escrito', 'Negotiate a priority in writing'],
      ['Propón una salida a un bloqueo', 'Suggest a way out of a blocker'],
    ],
    finalChallenge: ['Un daily con preguntas difíciles', 'A daily with hard questions'],
    canDos: {
      L: [
        [
          'Puedo seguir un daily completo si las personas hablan claro',
          'I can follow a whole daily if people speak clearly',
        ],
        [
          'Puedo entender la causa de un retraso y su efecto en el plan',
          'I can understand the cause of a delay and its effect on the plan',
        ],
        [
          'Puedo entender preguntas de seguimiento sobre mi avance',
          'I can understand follow-up questions about my progress',
        ],
      ],
      S: [
        [
          'Puedo resumir mi avance sin perderme en los detalles',
          'I can sum up my progress without getting lost in details',
        ],
        [
          'Puedo explicar por qué una tarea tardó más y qué cambia',
          'I can explain why a task took longer and what changes',
        ],
        [
          'Puedo proponer una solución a un bloqueo y pedir opiniones',
          'I can suggest a solution to a blocker and ask for opinions',
        ],
      ],
      R: [
        [
          'Puedo entender los avances de otros equipos y lo que me afecta',
          "I can understand other teams' updates and what affects me",
        ],
        [
          'Puedo entender una conversación sobre prioridades en el chat',
          'I can understand a chat conversation about priorities',
        ],
        ['Puedo entender el plan de un sprint y sus riesgos', 'I can understand the plan of a sprint and its risks'],
      ],
      W: [
        [
          'Puedo escribir un avance claro para alguien que no conoce la tarea',
          'I can write a clear update for someone who does not know the task',
        ],
        [
          'Puedo explicar por qué conviene cambiar una prioridad',
          'I can explain why it makes sense to change a priority',
        ],
        [
          'Puedo escribir un resumen del daily con acuerdos y responsables',
          'I can write a summary of the daily with agreements and owners',
        ],
      ],
    },
  },
};
