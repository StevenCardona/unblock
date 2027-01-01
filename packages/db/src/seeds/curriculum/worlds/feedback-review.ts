import type { WorldContent } from './world-content.ts';

export const feedbackReview: WorldContent = {
  A1: {
    stages: [
      ['Di que algo te gusta', 'Say that you like something'],
      ['Lee comentarios cortos', 'Read short comments'],
      ['Di que no entiendes', 'Say that you do not understand'],
      ['Agradece un comentario', 'Say thanks for a comment'],
      ['Di qué hay que cambiar', 'Say what needs to change'],
    ],
    finalChallenge: ['Tu primera revisión', 'Your first review'],
    canDos: {
      L: [
        ['Puedo entender si un comentario es bueno o malo', 'I can understand if a comment is good or bad'],
        [
          'Puedo entender una pregunta muy corta sobre mi trabajo',
          'I can understand a very short question about my work',
        ],
        [
          'Puedo entender qué debo cambiar si me lo dicen despacio',
          'I can understand what I need to change if people say it slowly',
        ],
      ],
      S: [
        ['Puedo decir que algo está bien', 'I can say that something is good'],
        [
          'Puedo decir que no entiendo y pedir que lo repitan',
          'I can say that I do not understand and ask people to repeat',
        ],
        ['Puedo decir qué cambio hace falta con una frase', 'I can say which change is needed in one sentence'],
      ],
      R: [
        ['Puedo entender comentarios de pocas palabras', 'I can understand comments of a few words'],
        ['Puedo entender si mi trabajo está aprobado o no', 'I can understand if my work is approved or not'],
        ['Puedo entender una petición de cambio sencilla', 'I can understand a simple change request'],
      ],
      W: [
        ['Puedo escribir un comentario positivo corto', 'I can write a short positive comment'],
        [
          'Puedo agradecer un comentario y decir que ya lo corregí',
          'I can say thanks for a comment and say that I fixed it',
        ],
        ['Puedo pedir un cambio sencillo por escrito', 'I can ask for a simple change in writing'],
      ],
    },
  },
  A2: {
    stages: [
      ['Agradece y acepta feedback', 'Say thanks and accept feedback'],
      ['Pregunta cuando algo no queda claro', 'Ask when something is not clear'],
      ['Pide cambios con tacto', 'Ask for changes with tact'],
      ['Responde un comentario de PR', 'Reply to a PR comment'],
      ['Sugiere una alternativa', 'Suggest an alternative'],
    ],
    finalChallenge: ['Tu primer code review en vivo', 'Your first live code review'],
    canDos: {
      L: [
        ['Puedo entender qué le gustó a alguien y qué no', 'I can understand what someone liked and what they did not'],
        [
          'Puedo entender una sugerencia hecha con “you could” o “maybe”',
          'I can understand a suggestion made with “you could” or “maybe”',
        ],
        ['Puedo entender la razón sencilla de un cambio', 'I can understand the simple reason for a change'],
      ],
      S: [
        [
          'Puedo agradecer el feedback y decir qué voy a cambiar',
          'I can say thanks for the feedback and say what I am going to change',
        ],
        [
          'Puedo sugerir un cambio sin que suene a orden',
          'I can suggest a change without making it sound like an order',
        ],
        ['Puedo proponer una alternativa con “what about…?”', 'I can suggest an alternative with “what about…?”'],
      ],
      R: [
        [
          'Puedo entender los comentarios de una revisión y cuáles son urgentes',
          'I can understand the comments of a review and which ones are urgent',
        ],
        [
          'Puedo entender una pregunta sobre una decisión que tomé',
          'I can understand a question about a decision I made',
        ],
        [
          'Puedo entender la descripción de un cambio y para qué sirve',
          'I can understand the description of a change and what it is for',
        ],
      ],
      W: [
        ['Puedo preguntar por escrito qué significa un comentario', 'I can ask in writing what a comment means'],
        ['Puedo responder un comentario con lo que hice y por qué', 'I can reply to a comment with what I did and why'],
        ['Puedo describir mi cambio en tres o cuatro frases', 'I can describe my change in three or four sentences'],
      ],
    },
  },
  B1: {
    stages: [
      ['Da feedback con un ejemplo', 'Give feedback with an example'],
      ['Explica tu decisión por escrito', 'Explain your decision in writing'],
      ['Muestra desacuerdo con respeto', 'Disagree with respect'],
      ['Escribe una revisión útil', 'Write a useful review'],
      ['Llega a un acuerdo', 'Reach an agreement'],
    ],
    finalChallenge: ['Una revisión con desacuerdos', 'A review with disagreements'],
    canDos: {
      L: [
        [
          'Puedo seguir un feedback con ejemplos y entender su intención',
          'I can follow feedback with examples and understand its intention',
        ],
        [
          'Puedo entender el argumento de alguien que no está de acuerdo',
          'I can understand the argument of someone who disagrees',
        ],
        [
          'Puedo entender los puntos de un acuerdo entre dos personas',
          'I can understand the points of an agreement between two people',
        ],
      ],
      S: [
        ['Puedo dar feedback con un ejemplo y su efecto', 'I can give feedback with an example and its effect'],
        ['Puedo decir que no estoy de acuerdo y explicar por qué', 'I can say that I disagree and explain why'],
        [
          'Puedo proponer un punto medio y confirmar el acuerdo',
          'I can suggest a middle ground and confirm the agreement',
        ],
      ],
      R: [
        [
          'Puedo entender la explicación de una decisión en una revisión',
          'I can understand the explanation of a decision in a review',
        ],
        [
          'Puedo distinguir una sugerencia opcional de un cambio obligatorio',
          'I can tell an optional suggestion from a required change',
        ],
        [
          'Puedo entender una guía de buenas prácticas del equipo',
          "I can understand the team's guide of good practices",
        ],
      ],
      W: [
        ['Puedo explicar por escrito por qué elegí una solución', 'I can explain in writing why I chose a solution'],
        [
          'Puedo escribir una revisión con lo bueno, lo que falta y una sugerencia',
          'I can write a review with what is good, what is missing and a suggestion',
        ],
        [
          'Puedo escribir el acuerdo final y los siguientes pasos',
          'I can write the final agreement and the next steps',
        ],
      ],
    },
  },
};
