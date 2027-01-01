import type { WorldContent } from './world-content.ts';

export const slackEmail: WorldContent = {
  A1: {
    stages: [
      ['Entiende un mensaje de voz corto', 'Understand a short voice message'],
      ['Responde sí, no o más tarde', 'Answer yes, no or later'],
      ['Deja un mensaje de voz sencillo', 'Leave a simple voice message'],
      ['Empieza y termina un correo', 'Start and end an email'],
      ['Pide algo con “please”', 'Ask for something with “please”'],
    ],
    finalChallenge: ['Un día de mensajes', 'A day of messages'],
    canDos: {
      L: [
        [
          'Puedo entender quién habla y qué necesita en un mensaje de voz corto',
          'I can understand who is talking and what they need in a short voice message',
        ],
        [
          'Puedo entender una hora y una fecha en un mensaje de voz',
          'I can understand a time and a date in a voice message',
        ],
        ['Puedo entender una petición sencilla dicha despacio', 'I can understand a simple request said slowly'],
      ],
      S: [
        ['Puedo responder de viva voz si puedo o no puedo', 'I can answer out loud if I can or cannot'],
        [
          'Puedo dejar un mensaje de voz con mi nombre y una idea',
          'I can leave a voice message with my name and one idea',
        ],
        [
          'Puedo pedir algo sencillo con “please” y dar las gracias',
          'I can ask for something simple with “please” and say thanks',
        ],
      ],
      R: [
        ['Puedo entender mensajes de chat muy cortos', 'I can understand very short chat messages'],
        [
          'Puedo entender de quién es un correo y para qué es',
          'I can understand who an email is from and what it is for',
        ],
        ['Puedo entender una petición sencilla por escrito', 'I can understand a simple written request'],
      ],
      W: [
        ['Puedo responder un mensaje con una frase', 'I can answer a message with one sentence'],
        [
          'Puedo escribir el saludo y la despedida de un correo',
          'I can write the greeting and the closing of an email',
        ],
        ['Puedo escribir un mensaje corto para pedir algo', 'I can write a short message to ask for something'],
      ],
    },
  },
  A2: {
    stages: [
      ['Resuelve un mensaje en una llamada', 'Turn a message into a quick call'],
      ['Pide algo con cortesía', 'Ask for something politely'],
      ['Explica un correo a un compañero', 'Explain an email to a teammate'],
      ['Haz seguimiento sin presionar', 'Follow up without pushing'],
      ['Acuerda una hora para hablar', 'Agree on a time to talk'],
    ],
    finalChallenge: ['Consigue una respuesta por escrito', 'Get an answer in writing'],
    canDos: {
      L: [
        ['Puedo entender el motivo de una llamada rápida', 'I can understand the reason for a quick call'],
        [
          'Puedo entender la idea principal de un correo que alguien me cuenta',
          'I can understand the main idea of an email that someone tells me about',
        ],
        ['Puedo entender propuestas de día y hora', 'I can understand suggestions of day and time'],
      ],
      S: [
        ['Puedo pedir una llamada corta y decir para qué', 'I can ask for a short call and say what it is for'],
        ['Puedo contar con mis palabras lo que dice un correo', 'I can say in my own words what an email says'],
        ['Puedo proponer una hora y aceptar o cambiar otra', 'I can suggest a time and accept or change another one'],
      ],
      R: [
        ['Puedo entender qué me piden en un mensaje amable', 'I can understand what a polite message asks me for'],
        ['Puedo entender un correo corto de seguimiento', 'I can understand a short follow-up email'],
        [
          'Puedo seguir un hilo corto y saber qué falta responder',
          'I can follow a short thread and know what still needs an answer',
        ],
      ],
      W: [
        [
          'Puedo pedir algo con “could you” y explicar para cuándo',
          'I can ask for something with “could you” and say by when',
        ],
        ['Puedo recordar una petición de forma amable', 'I can send a polite reminder about a request'],
        [
          'Puedo escribir un correo corto con saludo, motivo y cierre',
          'I can write a short email with a greeting, a reason and a closing',
        ],
      ],
    },
  },
  B1: {
    stages: [
      ['Aclara un malentendido hablando', 'Clear up a misunderstanding by talking'],
      ['Elige el tono correcto', 'Choose the right tone'],
      ['Resume un hilo largo en voz alta', 'Sum up a long thread out loud'],
      ['Da una mala noticia por correo', 'Give bad news by email'],
      ['Di que no y ofrece otra opción', 'Say no and offer another option'],
    ],
    finalChallenge: ['Calma un hilo tenso', 'Calm down a tense thread'],
    canDos: {
      L: [
        [
          'Puedo entender dónde estuvo el malentendido en una conversación',
          'I can understand where the misunderstanding was in a conversation',
        ],
        [
          'Puedo seguir el resumen hablado de un hilo con varias personas',
          'I can follow the spoken summary of a thread with several people',
        ],
        [
          'Puedo entender una negativa indirecta y la alternativa que ofrece',
          'I can understand an indirect no and the alternative it offers',
        ],
      ],
      S: [
        ['Puedo aclarar lo que quise decir en un mensaje', 'I can clarify what I meant in a message'],
        [
          'Puedo resumir un hilo largo: el problema, las opiniones y el acuerdo',
          'I can sum up a long thread: the problem, the opinions and the agreement',
        ],
        [
          'Puedo rechazar una petición con amabilidad y proponer otra cosa',
          'I can turn down a request politely and suggest something else',
        ],
      ],
      R: [
        [
          'Puedo notar si un mensaje es formal, cercano o está molesto',
          'I can notice if a message is formal, friendly or annoyed',
        ],
        [
          'Puedo entender un correo con varias ideas y lo que se espera de mí',
          'I can understand an email with several ideas and what is expected of me',
        ],
        ['Puedo seguir un hilo con opiniones distintas', 'I can follow a thread with different opinions'],
      ],
      W: [
        [
          'Puedo cambiar el tono de un mensaje según a quién le escribo',
          'I can change the tone of a message depending on who I write to',
        ],
        [
          'Puedo dar una mala noticia con su motivo y el siguiente paso',
          'I can give bad news with its reason and the next step',
        ],
        [
          'Puedo escribir un correo que resume un desacuerdo y propone una salida',
          'I can write an email that sums up a disagreement and suggests a way out',
        ],
      ],
    },
  },
};
