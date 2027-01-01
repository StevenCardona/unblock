import type { WorldContent } from './world-content.ts';

export const incidents: WorldContent = {
  A1: {
    stages: [
      ['Di que el sistema no responde', 'Say that the system is down'],
      ['Lee una alerta', 'Read an alert'],
      ['Di quién está ayudando', 'Say who is helping'],
      ['Avisa al equipo en el chat', 'Tell the team in the chat'],
      ['Di que ya funciona', 'Say that it works again'],
    ],
    finalChallenge: ['Tu primera alerta', 'Your first alert'],
    canDos: {
      L: [
        ['Puedo entender que hay un problema urgente', 'I can understand that there is an urgent problem'],
        ['Puedo entender quién se encarga de un problema', 'I can understand who is taking care of a problem'],
        ['Puedo entender si el problema ya está resuelto', 'I can understand if the problem is already solved'],
      ],
      S: [
        ['Puedo decir que un sistema no funciona', 'I can say that a system is not working'],
        ['Puedo decir quién está trabajando en el problema', 'I can say who is working on the problem'],
        ['Puedo decir que el problema está resuelto', 'I can say that the problem is solved'],
      ],
      R: [
        ['Puedo entender qué sistema falla en una alerta', 'I can understand which system is failing in an alert'],
        [
          'Puedo entender la hora y el estado de un incidente',
          'I can understand the time and the status of an incident',
        ],
        ['Puedo entender un aviso corto para los usuarios', 'I can understand a short notice for users'],
      ],
      W: [
        ['Puedo avisar de un problema con una frase', 'I can report a problem in one sentence'],
        ['Puedo escribir qué falla y desde qué hora', 'I can write what is failing and since what time'],
        ['Puedo escribir que todo funciona otra vez', 'I can write that everything works again'],
      ],
    },
  },
  A2: {
    stages: [
      ['Cuenta qué está pasando', 'Say what is happening'],
      ['Escribe un aviso para los usuarios', 'Write a notice for users'],
      ['Di qué ya probaron', 'Say what you have tried'],
      ['Actualiza el estado del incidente', 'Update the status of the incident'],
      ['Explica cómo se resolvió', 'Explain how it was solved'],
    ],
    finalChallenge: ['Un incidente de principio a fin', 'An incident from start to end'],
    canDos: {
      L: [
        ['Puedo entender qué falla y a quién afecta', 'I can understand what is failing and who it affects'],
        [
          'Puedo entender qué probó el equipo y qué resultado tuvo',
          'I can understand what the team tried and what the result was',
        ],
        [
          'Puedo entender una explicación sencilla de la solución',
          'I can understand a simple explanation of the solution',
        ],
      ],
      S: [
        ['Puedo decir qué está pasando y a quién afecta', 'I can say what is happening and who it affects'],
        ['Puedo contar qué probamos y qué pasó', 'I can say what we tried and what happened'],
        [
          'Puedo explicar con frases sencillas cómo lo resolvimos',
          'I can explain in simple sentences how we solved it',
        ],
      ],
      R: [
        ['Puedo entender el mensaje de estado de un servicio', 'I can understand the status message of a service'],
        [
          'Puedo seguir las novedades de un incidente en el chat',
          'I can follow the updates of an incident in the chat',
        ],
        ['Puedo entender los pasos de una guía de emergencia', 'I can understand the steps of an emergency guide'],
      ],
      W: [
        [
          'Puedo escribir un aviso claro y tranquilo para los usuarios',
          'I can write a clear and calm notice for users',
        ],
        [
          'Puedo actualizar el estado: qué sabemos y qué sigue',
          'I can update the status: what we know and what comes next',
        ],
        [
          'Puedo escribir en orden lo que pasó durante un incidente',
          'I can write in order what happened during an incident',
        ],
      ],
    },
  },
  B1: {
    stages: [
      ['Coordina la respuesta', 'Coordinate the response'],
      ['Explica el impacto a otras áreas', 'Explain the impact to other areas'],
      ['Explica la causa raíz', 'Explain the root cause'],
      ['Escribe el resumen del incidente', 'Write the incident summary'],
      ['Habla de errores sin culpar', 'Talk about mistakes without blame'],
    ],
    finalChallenge: ['La reunión después del incidente', 'The meeting after the incident'],
    canDos: {
      L: [
        [
          'Puedo seguir una llamada de incidente si hablan claro',
          'I can follow an incident call if people speak clearly',
        ],
        [
          'Puedo entender la causa de un incidente y lo que provocó',
          'I can understand the cause of an incident and what it led to',
        ],
        [
          'Puedo entender las propuestas para que no vuelva a pasar',
          'I can understand the proposals to stop it from happening again',
        ],
      ],
      S: [
        ['Puedo repartir tareas y confirmar quién hace qué', 'I can share out tasks and confirm who does what'],
        [
          'Puedo explicar qué estaba pasando cuando empezó el fallo y por qué ocurrió',
          'I can explain what was happening when the failure started and why it happened',
        ],
        [
          'Puedo hablar de un error con hechos y proponer mejoras',
          'I can talk about a mistake with facts and suggest improvements',
        ],
      ],
      R: [
        ['Puedo entender la cronología de un incidente', 'I can understand the timeline of an incident'],
        [
          'Puedo entender un resumen de incidente y su causa raíz',
          'I can understand an incident summary and its root cause',
        ],
        ['Puedo entender un plan de acciones y sus responsables', 'I can understand an action plan and its owners'],
      ],
      W: [
        [
          'Puedo explicar el impacto a personas que no son técnicas',
          'I can explain the impact to people who are not technical',
        ],
        [
          'Puedo escribir un resumen con qué pasó, por qué y cómo se resolvió',
          'I can write a summary with what happened, why and how it was solved',
        ],
        ['Puedo escribir acciones para evitar que se repita', 'I can write actions to stop it from happening again'],
      ],
    },
  },
};
