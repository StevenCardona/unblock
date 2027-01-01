import type { WorldContent } from './world-content.ts';

export const clientMeeting: WorldContent = {
  A1: {
    stages: [
      ['Saluda a un cliente', 'Say hello to a client'],
      ['Lee una invitación a una reunión', 'Read a meeting invitation'],
      ['Pide que hablen más despacio', 'Ask people to speak more slowly'],
      ['Confirma una reunión', 'Confirm a meeting'],
      ['Di que vas a averiguar algo', 'Say that you will find out'],
    ],
    finalChallenge: ['Tu primera llamada con un cliente', 'Your first call with a client'],
    canDos: {
      L: [
        ['Puedo entender el saludo y el nombre de un cliente', "I can understand a client's greeting and name"],
        [
          'Puedo entender si el cliente está contento o tiene un problema',
          'I can understand if the client is happy or has a problem',
        ],
        [
          'Puedo entender qué quiere el cliente si usa palabras sencillas',
          'I can understand what the client wants if they use simple words',
        ],
      ],
      S: [
        ['Puedo saludar a un cliente y decir quién soy', 'I can say hello to a client and say who I am'],
        ['Puedo pedir que repitan o hablen más despacio', 'I can ask people to repeat or speak more slowly'],
        ['Puedo decir que voy a averiguar algo y responder después', 'I can say that I will find out and answer later'],
      ],
      R: [
        [
          'Puedo entender la hora, el enlace y el tema de una invitación',
          'I can understand the time, the link and the topic of an invitation',
        ],
        ['Puedo entender una lista corta de temas', 'I can understand a short list of topics'],
        [
          'Puedo entender lo que pide un cliente en una o dos frases',
          'I can understand what a client asks for in one or two sentences',
        ],
      ],
      W: [
        [
          'Puedo aceptar o rechazar una invitación con una frase',
          'I can accept or decline an invitation in one sentence',
        ],
        ['Puedo confirmar el día y la hora de una reunión', 'I can confirm the day and the time of a meeting'],
        [
          'Puedo anotar en frases cortas lo que pidió el cliente',
          'I can write down in short sentences what the client asked for',
        ],
      ],
    },
  },
  A2: {
    stages: [
      ['Pregunta qué necesita el cliente', 'Ask what the client needs'],
      ['Entiende un pedido por correo', 'Understand a request by email'],
      ['Confirma lo que entendiste', 'Confirm what you understood'],
      ['Escribe las notas de la reunión', 'Write the meeting notes'],
      ['Explica qué sigue', 'Explain what comes next'],
    ],
    finalChallenge: ['Un cliente con un pedido nuevo', 'A client with a new request'],
    canDos: {
      L: [
        ['Puedo entender qué necesita el cliente y para cuándo', 'I can understand what the client needs and by when'],
        [
          'Puedo entender si el cliente confirma o corrige lo que dije',
          'I can understand if the client confirms or corrects what I said',
        ],
        [
          'Puedo entender preguntas sobre fechas y siguientes pasos',
          'I can understand questions about dates and next steps',
        ],
      ],
      S: [
        [
          'Puedo hacer preguntas sencillas para entender un pedido',
          'I can ask simple questions to understand a request',
        ],
        [
          'Puedo repetir con mis palabras lo que entendí para confirmarlo',
          'I can repeat in my own words what I understood to confirm it',
        ],
        ['Puedo explicar qué vamos a hacer y cuándo', 'I can explain what we are going to do and when'],
      ],
      R: [
        [
          'Puedo entender un correo sencillo con el pedido de un cliente',
          "I can understand a simple email with a client's request",
        ],
        [
          'Puedo entender notas de reunión y encontrar las decisiones',
          'I can understand meeting notes and find the decisions',
        ],
        ['Puedo entender una lista sencilla de requerimientos', 'I can understand a simple list of requirements'],
      ],
      W: [
        [
          'Puedo escribir una o dos preguntas para aclarar un pedido',
          'I can write one or two questions to clarify a request',
        ],
        [
          'Puedo escribir las notas de una reunión en puntos cortos',
          'I can write the notes of a meeting in short points',
        ],
        ['Puedo escribir un correo que confirma lo acordado', 'I can write an email that confirms what we agreed'],
      ],
    },
  },
  B1: {
    stages: [
      ['Descubre lo que hay detrás del pedido', 'Find out what is behind the request'],
      ['Convierte un pedido en requerimientos', 'Turn a request into requirements'],
      ['Maneja un cambio de alcance', 'Handle a change of scope'],
      ['Explica un retraso a un cliente', 'Explain a delay to a client'],
      ['Calma a un cliente molesto', 'Calm down an upset client'],
    ],
    finalChallenge: ['La reunión en la que todo cambia', 'The meeting where everything changes'],
    canDos: {
      L: [
        [
          'Puedo entender el problema real detrás de lo que pide un cliente',
          'I can understand the real problem behind what a client asks for',
        ],
        ['Puedo entender un cambio de pedido y sus razones', 'I can understand a change in a request and its reasons'],
        [
          'Puedo entender una queja y separar los hechos de las emociones',
          'I can understand a complaint and separate facts from emotions',
        ],
      ],
      S: [
        [
          'Puedo hacer preguntas indirectas y amables para aclarar un pedido',
          'I can ask polite, indirect questions to clarify a request',
        ],
        [
          'Puedo explicar qué implica un cambio en tiempo y trabajo',
          'I can explain what a change means in time and work',
        ],
        [
          'Puedo reconocer un problema, disculparme y proponer un plan',
          'I can acknowledge a problem, apologise and suggest a plan',
        ],
      ],
      R: [
        [
          'Puedo entender un documento de requerimientos y detectar dudas',
          'I can understand a requirements document and notice open questions',
        ],
        [
          'Puedo entender un correo largo de un cliente y sus prioridades',
          'I can understand a long email from a client and its priorities',
        ],
        [
          'Puedo entender una propuesta con alcance, fechas y condiciones',
          'I can understand a proposal with scope, dates and conditions',
        ],
      ],
      W: [
        [
          'Puedo escribir requerimientos claros a partir de una conversación',
          'I can write clear requirements from a conversation',
        ],
        [
          'Puedo explicar un retraso con su causa y una fecha nueva',
          'I can explain a delay with its cause and a new date',
        ],
        [
          'Puedo escribir un resumen para el cliente con acuerdos y pendientes',
          'I can write a summary for the client with agreements and open points',
        ],
      ],
    },
  },
};
