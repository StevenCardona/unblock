import type { WorldContent } from './world-content.ts';

export const demoPresentation: WorldContent = {
  A1: {
    stages: [
      ['Empieza una demo', 'Start a demo'],
      ['Lee una diapositiva sencilla', 'Read a simple slide'],
      ['Muestra una pantalla', 'Show a screen'],
      ['Escribe un título y tres puntos', 'Write a title and three points'],
      ['Termina y da las gracias', 'Finish and say thanks'],
    ],
    finalChallenge: ['Una demo de un minuto', 'A one-minute demo'],
    canDos: {
      L: [
        ['Puedo entender de qué trata una demo', 'I can understand what a demo is about'],
        [
          'Puedo entender qué parte de la pantalla están mostrando',
          'I can understand which part of the screen they are showing',
        ],
        [
          'Puedo entender una pregunta corta al final de una demo',
          'I can understand a short question at the end of a demo',
        ],
      ],
      S: [
        ['Puedo saludar y decir qué voy a mostrar', 'I can say hello and say what I am going to show'],
        ['Puedo decir qué es cada cosa en una pantalla', 'I can say what each thing on a screen is'],
        [
          'Puedo cerrar una demo, dar las gracias y preguntar si hay dudas',
          'I can close a demo, say thanks and ask if there are questions',
        ],
      ],
      R: [
        [
          'Puedo entender el título y los puntos de una diapositiva',
          'I can understand the title and the points of a slide',
        ],
        ['Puedo entender los textos de una pantalla sencilla', 'I can understand the texts of a simple screen'],
        [
          'Puedo entender la invitación y la agenda de una demo',
          'I can understand the invitation and the agenda of a demo',
        ],
      ],
      W: [
        ['Puedo escribir un título corto para una diapositiva', 'I can write a short title for a slide'],
        ['Puedo escribir tres puntos cortos sobre lo que hice', 'I can write three short points about what I did'],
        [
          'Puedo escribir lo que voy a decir en una demo muy corta',
          'I can write what I am going to say in a very short demo',
        ],
      ],
    },
  },
  A2: {
    stages: [
      ['Di qué problema resuelve', 'Say which problem it solves'],
      ['Prepara el guion de tu demo', 'Prepare the script of your demo'],
      ['Muestra los pasos en orden', 'Show the steps in order'],
      ['Escribe la invitación a tu demo', 'Write the invitation to your demo'],
      ['Responde preguntas sencillas', 'Answer simple questions'],
    ],
    finalChallenge: ['Muestra tu trabajo al equipo', 'Show your work to the team'],
    canDos: {
      L: [
        [
          'Puedo entender qué problema resuelve lo que muestran',
          'I can understand which problem is solved by what they show',
        ],
        [
          'Puedo seguir una demo si explican los pasos en orden',
          'I can follow a demo if they explain the steps in order',
        ],
        [
          'Puedo entender preguntas directas sobre lo que mostré',
          'I can understand direct questions about what I showed',
        ],
      ],
      S: [
        ['Puedo decir para quién es una función y para qué sirve', 'I can say who a feature is for and what it is for'],
        [
          'Puedo mostrar los pasos con “first”, “then” y “finally”',
          'I can show the steps with “first”, “then” and “finally”',
        ],
        [
          'Puedo responder una pregunta sencilla o decir que lo averiguo',
          'I can answer a simple question or say that I will find out',
        ],
      ],
      R: [
        ['Puedo entender el guion de una demo', 'I can understand the script of a demo'],
        ['Puedo entender las notas de una versión nueva', 'I can understand the notes of a new version'],
        ['Puedo entender comentarios sencillos después de una demo', 'I can understand simple comments after a demo'],
      ],
      W: [
        [
          'Puedo escribir un guion corto con inicio, pasos y cierre',
          'I can write a short script with a start, steps and a close',
        ],
        [
          'Puedo escribir una invitación que dice qué voy a mostrar y por qué',
          'I can write an invitation that says what I am going to show and why',
        ],
        ['Puedo escribir un resumen corto de una función nueva', 'I can write a short summary of a new feature'],
      ],
    },
  },
  B1: {
    stages: [
      ['Cuenta la historia detrás de una función', 'Tell the story behind a feature'],
      ['Escribe diapositivas que se entiendan solas', 'Write slides that work on their own'],
      ['Explica un resultado con datos', 'Explain a result with data'],
      ['Comparte el resumen de la demo', 'Share the summary of the demo'],
      ['Maneja una pregunta difícil', 'Handle a hard question'],
    ],
    finalChallenge: ['La demo en la que algo falla', 'The demo where something fails'],
    canDos: {
      L: [
        [
          'Puedo seguir una presentación clara y sus ideas principales',
          'I can follow a clear presentation and its main ideas',
        ],
        [
          'Puedo entender la explicación de una gráfica o de un resultado',
          'I can understand the explanation of a chart or a result',
        ],
        [
          'Puedo entender una pregunta difícil y lo que de verdad quieren saber',
          'I can understand a hard question and what people really want to know',
        ],
      ],
      S: [
        [
          'Puedo presentar una función contando el problema, la idea y el resultado',
          'I can present a feature by telling the problem, the idea and the result',
        ],
        [
          'Puedo explicar qué significa un dato y por qué importa',
          'I can explain what a figure means and why it matters',
        ],
        [
          'Puedo ganar tiempo y responder con calma una pregunta difícil',
          'I can gain time and answer a hard question calmly',
        ],
      ],
      R: [
        [
          'Puedo entender una presentación completa sin que me la expliquen',
          'I can understand a whole presentation without an explanation',
        ],
        [
          'Puedo entender un informe corto con datos y conclusiones',
          'I can understand a short report with data and conclusions',
        ],
        ['Puedo entender opiniones distintas sobre una demo', 'I can understand different opinions about a demo'],
      ],
      W: [
        ['Puedo escribir diapositivas claras con una idea en cada una', 'I can write clear slides with one idea each'],
        [
          'Puedo escribir el resumen de una demo con preguntas y respuestas',
          'I can write the summary of a demo with questions and answers',
        ],
        [
          'Puedo escribir un anuncio que explica el valor de una función',
          'I can write an announcement that explains the value of a feature',
        ],
      ],
    },
  },
};
