import type { WorldContent } from './world-content.ts';

export const jobInterview: WorldContent = {
  A1: {
    stages: [
      ['Saluda en una entrevista', 'Say hello in an interview'],
      ['Lee una oferta corta', 'Read a short job ad'],
      ['Di qué sabes hacer', 'Say what you can do'],
      ['Escribe los datos de tu CV', 'Write the details of your CV'],
      ['Responde preguntas muy comunes', 'Answer very common questions'],
    ],
    finalChallenge: ['Una llamada de cinco minutos', 'A five-minute call'],
    canDos: {
      L: [
        [
          'Puedo entender el saludo y el nombre de quien me entrevista',
          "I can understand the interviewer's greeting and name",
        ],
        [
          'Puedo entender preguntas sencillas sobre lo que sé hacer',
          'I can understand simple questions about what I can do',
        ],
        ['Puedo entender preguntas muy comunes de una entrevista', 'I can understand very common interview questions'],
      ],
      S: [
        [
          'Puedo saludar y decir mi nombre y mi rol en una entrevista',
          'I can say hello, my name and my role in an interview',
        ],
        ['Puedo decir qué sé hacer con “I can”', 'I can say what I am able to do with “I can”'],
        [
          'Puedo responder con frases cortas quién soy y qué busco',
          'I can answer in short sentences who I am and what I am looking for',
        ],
      ],
      R: [
        [
          'Puedo entender el puesto, la ciudad y el horario de una oferta',
          'I can understand the position, the city and the schedule of a job ad',
        ],
        ['Puedo entender una lista corta de requisitos', 'I can understand a short list of requirements'],
        [
          'Puedo entender un mensaje corto de una persona que recluta',
          'I can understand a short message from a recruiter',
        ],
      ],
      W: [
        ['Puedo escribir mis datos y mi rol en un formulario', 'I can write my details and my role in a form'],
        [
          'Puedo escribir una lista de mis herramientas y de los idiomas que hablo',
          'I can write a list of my tools and the languages I speak',
        ],
        [
          'Puedo escribir dos o tres frases sobre mi experiencia',
          'I can write two or three sentences about my experience',
        ],
      ],
    },
  },
  A2: {
    stages: [
      ['Cuéntame sobre ti', 'Tell me about yourself'],
      ['Responde a una persona que recluta', 'Reply to a recruiter'],
      ['Habla de un proyecto', 'Talk about a project'],
      ['Describe tu experiencia en tu CV', 'Describe your experience in your CV'],
      ['Haz preguntas sobre el puesto', 'Ask questions about the position'],
    ],
    finalChallenge: ['La primera entrevista', 'The first interview'],
    canDos: {
      L: [
        [
          'Puedo entender qué quieren saber cuando piden que hable de mí',
          'I can understand what people want to know when they ask about me',
        ],
        [
          'Puedo entender preguntas sobre un proyecto en el que trabajé',
          'I can understand questions about a project I worked on',
        ],
        [
          'Puedo entender la descripción sencilla de un puesto',
          'I can understand the simple description of a position',
        ],
      ],
      S: [
        [
          'Puedo hablar de mí durante un minuto: presente, pasado y qué busco',
          'I can talk about myself for a minute: present, past and what I am looking for',
        ],
        ['Puedo describir un proyecto y lo que hice en él', 'I can describe a project and what I did in it'],
        [
          'Puedo hacer dos o tres preguntas sobre el equipo y el puesto',
          'I can ask two or three questions about the team and the position',
        ],
      ],
      R: [
        [
          'Puedo entender el mensaje de una persona que recluta y qué propone',
          "I can understand a recruiter's message and what they suggest",
        ],
        [
          'Puedo entender las tareas y los requisitos de una oferta',
          'I can understand the tasks and the requirements of a job ad',
        ],
        ['Puedo entender los pasos de un proceso de selección', 'I can understand the steps of a hiring process'],
      ],
      W: [
        [
          'Puedo responder a una oferta y decir que me interesa',
          'I can reply to an offer and say that I am interested',
        ],
        ['Puedo describir mi experiencia con verbos en pasado', 'I can describe my experience with verbs in the past'],
        [
          'Puedo escribir un mensaje de agradecimiento después de una entrevista',
          'I can write a thank-you message after an interview',
        ],
      ],
    },
  },
  B1: {
    stages: [
      ['Cuenta una experiencia con STAR', 'Tell an experience with STAR'],
      ['Adapta tu CV a una oferta', 'Adapt your CV to a job ad'],
      ['Explica una decisión técnica sencilla', 'Explain a simple technical decision'],
      ['Escribe por qué quieres ese puesto', 'Write why you want that job'],
      ['Habla de un error y lo que aprendiste', 'Talk about a mistake and what you learned'],
    ],
    finalChallenge: ['La entrevista final', 'The final interview'],
    canDos: {
      L: [
        [
          'Puedo entender preguntas de comportamiento y qué buscan saber',
          'I can understand behavioural questions and what they are looking for',
        ],
        [
          'Puedo seguir la explicación de un caso o de un reto del puesto',
          'I can follow the explanation of a case or a challenge of the position',
        ],
        [
          'Puedo entender preguntas de seguimiento sobre mis respuestas',
          'I can understand follow-up questions about my answers',
        ],
      ],
      S: [
        [
          'Puedo contar una experiencia con situación, tarea, acción y resultado',
          'I can tell an experience with situation, task, action and result',
        ],
        [
          'Puedo explicar una decisión de un proyecto a alguien que no lo conoce',
          'I can explain a project decision to someone who does not know it',
        ],
        [
          'Puedo hablar de un error, de lo que aprendí y de lo que he cambiado',
          'I can talk about a mistake, what I learned and what I have changed',
        ],
      ],
      R: [
        [
          'Puedo entender una oferta completa y saber si encajo',
          'I can understand a whole job ad and know if I am a good fit',
        ],
        [
          'Puedo entender información sobre una empresa y su forma de trabajar',
          'I can understand information about a company and how it works',
        ],
        [
          'Puedo entender una carta de oferta y sus condiciones principales',
          'I can understand an offer letter and its main conditions',
        ],
      ],
      W: [
        [
          'Puedo escribir logros de mi CV que respondan a una oferta',
          'I can write achievements in my CV that match a job ad',
        ],
        [
          'Puedo escribir una carta corta que explica por qué quiero el puesto',
          'I can write a short letter that explains why I want the job',
        ],
        [
          'Puedo responder una oferta con preguntas sobre las condiciones',
          'I can reply to an offer with questions about the conditions',
        ],
      ],
    },
  },
};
