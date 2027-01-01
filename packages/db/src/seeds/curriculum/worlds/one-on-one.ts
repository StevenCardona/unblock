import type { WorldContent } from './world-content.ts';

export const oneOnOne: WorldContent = {
  A1: {
    stages: [
      ['Di cómo estás', 'Say how you are'],
      ['Lee el mensaje de tu jefe', "Read your manager's message"],
      ['Di qué te gusta de tu trabajo', 'Say what you like about your job'],
      ['Escribe tus temas para la reunión', 'Write your topics for the meeting'],
      ['Di qué quieres aprender', 'Say what you want to learn'],
    ],
    finalChallenge: ['Tu primera 1:1', 'Your first 1:1'],
    canDos: {
      L: [
        ['Puedo entender cuando me preguntan cómo estoy', 'I can understand when people ask me how I am'],
        ['Puedo entender preguntas sencillas sobre mi trabajo', 'I can understand simple questions about my job'],
        [
          'Puedo entender cuando me dicen que hice algo bien',
          'I can understand when people say that I did something well',
        ],
      ],
      S: [
        [
          'Puedo decir cómo estoy y preguntarle lo mismo a otra persona',
          'I can say how I am and ask someone else the same',
        ],
        [
          'Puedo decir qué me gusta y qué no me gusta de mi trabajo',
          'I can say what I like and do not like about my job',
        ],
        ['Puedo decir qué quiero aprender', 'I can say what I want to learn'],
      ],
      R: [
        ['Puedo entender un mensaje corto de mi jefe', 'I can understand a short message from my manager'],
        ['Puedo entender la lista de temas de una reunión', 'I can understand the list of topics of a meeting'],
        ['Puedo entender una meta escrita con palabras sencillas', 'I can understand a goal written in simple words'],
      ],
      W: [
        ['Puedo confirmar una 1:1 con un mensaje corto', 'I can confirm a 1:1 with a short message'],
        ['Puedo escribir dos o tres temas para una 1:1', 'I can write two or three topics for a 1:1'],
        ['Puedo escribir una meta sencilla con “I want to”', 'I can write a simple goal with “I want to”'],
      ],
    },
  },
  A2: {
    stages: [
      ['Cuenta cómo te fue esta semana', 'Say how your week went'],
      ['Escribe un logro', 'Write an achievement'],
      ['Pide feedback', 'Ask for feedback'],
      ['Escribe tus metas del trimestre', 'Write your goals for the quarter'],
      ['Habla de algo que te cuesta', 'Talk about something that is hard for you'],
    ],
    finalChallenge: ['Una 1:1 honesta', 'An honest 1:1'],
    canDos: {
      L: [
        [
          'Puedo entender preguntas sobre mi semana y mi carga de trabajo',
          'I can understand questions about my week and my workload',
        ],
        ['Puedo entender feedback sencillo sobre lo que hice', 'I can understand simple feedback about what I did'],
        ['Puedo entender un consejo sencillo de mi jefe', 'I can understand simple advice from my manager'],
      ],
      S: [
        [
          'Puedo contar qué salió bien y qué salió mal esta semana',
          'I can say what went well and what went wrong this week',
        ],
        ['Puedo pedir feedback sobre algo concreto', 'I can ask for feedback about something specific'],
        ['Puedo decir qué me cuesta y pedir un consejo', 'I can say what is hard for me and ask for advice'],
      ],
      R: [
        [
          'Puedo entender un comentario escrito sobre mi desempeño',
          'I can understand a written comment about my performance',
        ],
        [
          'Puedo entender las metas del equipo y cuáles son mías',
          "I can understand the team's goals and which ones are mine",
        ],
        [
          'Puedo entender las notas de una 1:1 y mis compromisos',
          'I can understand the notes of a 1:1 and my commitments',
        ],
      ],
      W: [
        ['Puedo escribir un logro: qué hice y qué cambió', 'I can write an achievement: what I did and what changed'],
        ['Puedo escribir dos metas con fecha', 'I can write two goals with a date'],
        [
          'Puedo escribir un mensaje para pedir una conversación con mi jefe',
          'I can write a message to ask my manager for a conversation',
        ],
      ],
    },
  },
  B1: {
    stages: [
      ['Habla de tus logros sin exagerar', 'Talk about your achievements without exaggerating'],
      ['Escribe tu autoevaluación', 'Write your self-review'],
      ['Responde a un feedback difícil', 'Respond to difficult feedback'],
      ['Pide un cambio por escrito', 'Ask for a change in writing'],
      ['Pide un aumento', 'Ask for a raise'],
    ],
    finalChallenge: ['La conversación sobre tu futuro', 'The conversation about your future'],
    canDos: {
      L: [
        ['Puedo entender qué valora mi jefe de mi trabajo', 'I can understand what my manager values in my work'],
        [
          'Puedo entender un feedback difícil sin perder los detalles',
          'I can understand difficult feedback without missing the details',
        ],
        [
          'Puedo entender las condiciones de una propuesta de crecimiento',
          'I can understand the conditions of a growth proposal',
        ],
      ],
      S: [
        [
          'Puedo hablar de lo que he logrado y del impacto que tuvo',
          'I can talk about what I have achieved and the impact it had',
        ],
        [
          'Puedo responder a un feedback difícil con calma y preguntas',
          'I can respond to difficult feedback with calm and questions',
        ],
        [
          'Puedo pedir un aumento o un cambio y dar mis razones',
          'I can ask for a raise or a change and give my reasons',
        ],
      ],
      R: [
        ['Puedo entender una evaluación de desempeño completa', 'I can understand a whole performance review'],
        [
          'Puedo entender qué se espera en cada nivel de una carrera',
          'I can understand what is expected at each level of a career path',
        ],
        [
          'Puedo entender una oferta interna y compararla con mi situación',
          'I can understand an internal offer and compare it with my situation',
        ],
      ],
      W: [
        ['Puedo escribir una autoevaluación con ejemplos', 'I can write a self-review with examples'],
        [
          'Puedo pedir por escrito un cambio y explicar mis razones',
          'I can ask for a change in writing and explain my reasons',
        ],
        [
          'Puedo escribir un plan de crecimiento con pasos y apoyo necesario',
          'I can write a growth plan with steps and the support I need',
        ],
      ],
    },
  },
};
