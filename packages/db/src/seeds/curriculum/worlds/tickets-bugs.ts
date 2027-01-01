import type { WorldContent } from './world-content.ts';

export const ticketsBugs: WorldContent = {
  A1: {
    stages: [
      ['Di que algo no funciona', 'Say that something does not work'],
      ['Lee un ticket corto', 'Read a short ticket'],
      ['Di dónde está el error', 'Say where the error is'],
      ['Escribe el título de un ticket', 'Write the title of a ticket'],
      ['Sigue instrucciones paso a paso', 'Follow instructions step by step'],
    ],
    finalChallenge: ['Reporta tu primer bug', 'Report your first bug'],
    canDos: {
      L: [
        [
          'Puedo entender qué parte de una aplicación no funciona',
          'I can understand which part of an app does not work',
        ],
        [
          'Puedo entender en qué pantalla o botón está el error',
          'I can understand which screen or button has the error',
        ],
        [
          'Puedo seguir instrucciones cortas como abrir, hacer clic y escribir',
          'I can follow short instructions such as open, click and type',
        ],
      ],
      S: [
        ['Puedo decir que algo no funciona', 'I can say that something does not work'],
        ['Puedo decir en qué pantalla veo el error', 'I can say on which screen I see the error'],
        ['Puedo decir los pasos que hago, uno por uno', 'I can say the steps I follow, one by one'],
      ],
      R: [
        [
          'Puedo entender el título y la prioridad de un ticket',
          'I can understand the title and the priority of a ticket',
        ],
        ['Puedo entender un mensaje de error sencillo', 'I can understand a simple error message'],
        ['Puedo entender una lista corta de pasos', 'I can understand a short list of steps'],
      ],
      W: [
        ['Puedo escribir qué no funciona con pocas palabras', 'I can write what does not work in a few words'],
        ['Puedo escribir un título claro para un ticket', 'I can write a clear title for a ticket'],
        ['Puedo escribir tres pasos para llegar al error', 'I can write three steps to get to the error'],
      ],
    },
  },
  A2: {
    stages: [
      ['Describe lo que ves en pantalla', 'Describe what you see on the screen'],
      ['Escribe los pasos para reproducirlo', 'Write the steps to reproduce it'],
      ['Explica cuándo empezó el error', 'Explain when the error started'],
      ['Comenta un ticket con novedades', 'Comment on a ticket with news'],
      ['Responde preguntas sobre un bug', 'Answer questions about a bug'],
    ],
    finalChallenge: ['Un bug report que nadie devuelve', 'A bug report that nobody sends back'],
    canDos: {
      L: [
        ['Puedo entender la descripción sencilla de un error', 'I can understand the simple description of an error'],
        ['Puedo entender cuándo y cómo empezó un problema', 'I can understand when and how a problem started'],
        ['Puedo entender preguntas directas sobre un bug', 'I can understand direct questions about a bug'],
      ],
      S: [
        ['Puedo describir qué está pasando en la pantalla', 'I can describe what is happening on the screen'],
        [
          'Puedo decir cuándo empezó el error y qué cambió antes',
          'I can say when the error started and what changed before',
        ],
        [
          'Puedo responder qué esperaba y qué pasó en realidad',
          'I can answer what I expected and what really happened',
        ],
      ],
      R: [
        [
          'Puedo seguir los pasos de un ticket para ver el error',
          'I can follow the steps of a ticket to see the error',
        ],
        ['Puedo entender los comentarios de un ticket', 'I can understand the comments of a ticket'],
        ['Puedo entender qué se considera terminado en una tarea', 'I can understand what counts as done in a task'],
      ],
      W: [
        ['Puedo escribir pasos ordenados para reproducir un error', 'I can write ordered steps to reproduce an error'],
        [
          'Puedo comentar en un ticket qué probé y qué pasó',
          'I can comment on a ticket what I tried and what happened',
        ],
        [
          'Puedo escribir un bug report con pasos, resultado esperado y resultado real',
          'I can write a bug report with steps, expected result and actual result',
        ],
      ],
    },
  },
  B1: {
    stages: [
      ['Explica la causa de un error', 'Explain the cause of an error'],
      ['Escribe un reporte completo', 'Write a complete report'],
      ['Compara dos formas de arreglarlo', 'Compare two ways to fix it'],
      ['Explica tu estimación en un ticket', 'Explain your estimate in a ticket'],
      ['Defiende la prioridad de un bug', 'Defend the priority of a bug'],
    ],
    finalChallenge: ['La reunión de revisión de bugs', 'The bug review meeting'],
    canDos: {
      L: [
        [
          'Puedo seguir una explicación clara sobre la causa de un error',
          'I can follow a clear explanation of the cause of an error',
        ],
        [
          'Puedo entender las ventajas y desventajas de dos soluciones',
          'I can understand the pros and cons of two solutions',
        ],
        [
          'Puedo seguir una conversación sobre qué bug va primero',
          'I can follow a conversation about which bug goes first',
        ],
      ],
      S: [
        ['Puedo explicar un problema y su causa probable', 'I can explain a problem and its likely cause'],
        [
          'Puedo comparar dos soluciones y decir cuál prefiero',
          'I can compare two solutions and say which one I prefer',
        ],
        ['Puedo explicar por qué un bug es urgente o puede esperar', 'I can explain why a bug is urgent or can wait'],
      ],
      R: [
        [
          'Puedo entender un reporte detallado y detectar lo que falta',
          'I can understand a detailed report and notice what is missing',
        ],
        [
          'Puedo entender la discusión de un ticket y su conclusión',
          'I can understand the discussion of a ticket and its conclusion',
        ],
        [
          'Puedo encontrar en la documentación lo que explica un error',
          'I can find what explains an error in the documentation',
        ],
      ],
      W: [
        [
          'Puedo escribir un reporte con contexto, pasos e impacto',
          'I can write a report with context, steps and impact',
        ],
        [
          'Puedo explicar en un ticket cuánto tardaré y por qué',
          'I can explain in a ticket how long it will take me and why',
        ],
        [
          'Puedo escribir la explicación de un arreglo para quien no programa',
          'I can write the explanation of a fix for someone who does not code',
        ],
      ],
    },
  },
};
