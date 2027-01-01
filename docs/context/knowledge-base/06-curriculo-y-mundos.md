# 06 — Currículo y mundos

[← Directorio](README.md)

## 1. Estructura

```text
Temporada (= nivel del mapa: A1, A2, B1, B2, C1)
 └── Mundo (contexto de trabajo, con su guía)          ← nodos grandes del mapa 2D
      └── Paso (lección de 5–10 min, 3–6 ejercicios)   ← nodos pequeños del camino
           └── Ejercicio (ver 05-ejercicios.md)
      └── Reto final (al terminar los pasos del mundo)
```

- **Currículo en espiral:** los mismos 10 contextos se repiten en cada temporada con más complejidad. En A2 el daily es "ayer hice, hoy haré"; en B2 es "explicar un trade-off y proponer alternativas".
- El orden de los mundos dentro de una temporada se **personaliza** con las metas y contextos del onboarding. Si su meta es entrevistas, "Job Interview" sube de posición. "First Day" siempre es el primero de A1 y A2. Cada mundo suma **2 puntos por cada situación** elegida y **1 por cada meta**; los empates siguen el orden de §2 (aprobado el 2027-01-01):

  | Mundo | Situaciones (2 puntos) | Metas (1 punto) |
  | --- | --- | --- |
  | Daily Standup | Dailies y reuniones | Trabajo actual |
  | Tickets & Bugs | Documentación | Trabajo actual, leer documentación |
  | Slack & Email | Chat, correos | Trabajo remoto |
  | Feedback & Code Review | Code review | — |
  | Client Meeting | Reuniones con clientes | Hablar con clientes |
  | Demo & Presentation | Presentaciones y demos | Hablar con clientes, ascender |
  | 1:1 & Career | — | Ascender |
  | Job Interview | Entrevistas | Entrevistas, trabajo remoto |

- **Antes de la prueba de nivel** se muestra la temporada más alta que alcancen al menos 2 habilidades según las respuestas del onboarding, con tope en **B1** (aprobado el 2027-01-01).
- Cada mundo tiene **5 pasos + reto final** en el MVP (configurable por mundo).
- El contenido de los pasos (los ejercicios) se genera por IA; la **estructura** (mundos, pasos, objetivos can-do de cada paso, guías) es contenido fijo que se edita en el panel.

## 2. Los 10 mundos

| # | Mundo (clave) | Contexto | Ejemplos de objetivos can-do | Gramática y funciones típicas |
| --- | --- | --- | --- | --- |
| 1 | First Day (`first-day`) | Presentarse, su rol, su equipo y su stack | Presentarse en 30 s; decir qué hace y con qué tecnologías | Presente simple, *to be*, *I work on…* |
| 2 | Daily Standup (`daily-standup`) | Avance, plan y bloqueos | Dar un update en < 1 min; decir que está bloqueado y por qué | Pasado simple, *going to*, *I'm blocked by…* |
| 3 | Tickets & Bugs (`tickets-bugs`) | Describir problemas, pasos para reproducir | Escribir un bug report claro; explicar un error | Imperativos, presente continuo, secuenciadores |
| 4 | Slack & Email (`slack-email`) | Comunicación escrita asíncrona | Pedir algo con cortesía; hacer seguimiento; responder un correo | Modales (*could, would*), registro formal e informal |
| 5 | Feedback & Code Review (`feedback-review`) | Dar y recibir comentarios | Sugerir un cambio sin sonar agresivo; aceptar feedback | *Should, might, what about…*, suavizadores |
| 6 | Client Meeting (`client-meeting`) | Requerimientos, aclaraciones | Hacer preguntas de aclaración; confirmar lo entendido | Preguntas indirectas, *so what you mean is…* |
| 7 | Demo & Presentation (`demo-presentation`) | Mostrar el trabajo | Estructurar una demo; manejar preguntas | Conectores, voz pasiva básica |
| 8 | 1:1 & Career (`one-on-one`) | Feedback con el jefe, metas, aumento | Hablar de logros; pedir feedback; negociar | Presente perfecto, condicionales |
| 9 | Incidents (`incidents`) | Algo falló en producción | Comunicar un incidente; escribir un resumen post-incidente | Pasado continuo, causa y efecto |
| 10 | Job Interview (`job-interview`) | Entrevista técnica y de comportamiento | Contar una experiencia con el método STAR; hablar de su experiencia | Mezcla de tiempos, presente perfecto continuo |

Los objetivos can-do exactos por temporada y paso se cargan como datos semilla en `can_do_statements` (spec S15). Son textos propios guiados por el MCER: uno por mundo, subnivel y habilidad. En el MVP se cargan las temporadas **A1, A2 y B1** completas; B2 y C1 se agregan después desde el panel.

## 3. Guías de los mundos

Cada mundo tiene una **guía**: un personaje 2D con nombre, rol de trabajo y personalidad. Es "tu jefe" en ese contexto y también el jefe final del mundo. **Solo texto** (burbujas), sin voz.

| Momento | Qué dice o hace la guía |
| --- | --- |
| Primera entrada al mundo | Se presenta, explica el contexto y qué vas a lograr: "Hola, soy {nombre}, la Scrum Master del equipo. Aquí vas a aprender a dar tu update en menos de un minuto." |
| Antes de cada paso | Dice qué toca y por qué: "Hoy reforzamos el pasado, que ayer te costó." |
| Después de cada paso | Reacción breve según el resultado y un 💡 tip profesional (§6) |
| Reto final | Presenta la situación y es el personaje con el que interactúas |
| Mundo completado | Felicita, resume lo aprendido y presenta al siguiente mundo |
| Usuario que vuelve tras días sin entrar | "¡Volviste! Retomemos donde quedamos." |

- Los textos de la guía se generan con el **perfil de comunicación** del usuario (ver [`07-personalizacion.md`](07-personalizacion.md) §6) a partir de **frases base** por momento, editables en el panel. Siempre cortos (máximo 2 frases).
- La guía habla en el idioma de la interfaz.
- Guía y rol por mundo: 1 Maya, HR / Onboarding buddy · 2 Tom, Scrum Master · 3 Priya, QA Lead · 4 Daniel, Team Lead · 5 Kenji, Senior Developer · 6 Amara, Client / Product Owner · 7 Lena, Product Manager · 8 Marcus, Engineering Manager · 9 Chloe, SRE / On-call Lead · 10 Omar, Recruiter.
- Cada guía **conserva su nombre en todas las temporadas**. Apariencia y personalidad: [`../../design/guides.md`](../../design/guides.md) (aprobadas el 2026-12-31). Los acentos de los audios de cada mundo deben corresponder con su guía.

## 4. Anatomía de un paso

| # | Fase | Qué pasa | Duración |
| --- | --- | --- | --- |
| 1 | Contexto | La guía pone la situación: "Mañana es el daily y te van a preguntar por el bug del login." | 15 s |
| 2 | Input | Modelo: un diálogo, correo o mensaje corto (audio + texto) con **3–5 frases clave** resaltadas y guardables | 1–2 min |
| 3 | Práctica guiada | 1–2 ejercicios de reconocimiento o control (`LISTEN_CHOICE`, `DICTATION`, `SENTENCE_BUILD`, `READ_ALOUD`) | 2–3 min |
| 4 | Producción | 1–2 ejercicios de la tarea real (`WRITE_TASK`, `LISTEN_ANSWER`, `SCREEN_QUESTION_SPOKEN`) | 2–4 min |
| 5 | Feedback y cierre | Puntaje del paso, estrellas, XP, gemas, cofre (F2); las frases clave y los errores pasan a Estudio y al repaso | 30 s |

- Puntaje del paso = promedio de los puntajes de sus ejercicios, ponderado por duración estimada.
- Al terminar el paso se generan sus **apuntes** (ver [`08-estudio.md`](08-estudio.md) §3).

## 5. Escenarios por rol y complejidad técnica

- El **mundo** es igual para todos; el **escenario** de cada ejercicio cambia según el rol (`role_scenarios`):

| Mundo | Frontend | QA | Data / BI | Soporte | Analista de requerimientos |
| --- | --- | --- | --- | --- | --- |
| Tickets & Bugs | El botón no se ve en Safari | Reportar un bug con pasos para reproducir | La consulta del reporte tarda demasiado | Un cliente no puede iniciar sesión | Un requerimiento quedó ambiguo |
| Client Meeting | El cliente quiere cambiar el diseño de una pantalla | Explicar qué casos se probaron | Explicar una métrica que bajó | Llamada con un cliente molesto | Levantar los requerimientos de una pantalla nueva |

- **Regla de complejidad técnica** (D-14): `nivel_técnico = min(seniority − 1, tope por nivel de inglés)`, con mínimo "básico".
  - Seniority: Estudiante 0 · Junior 1 · Semi 2 · Senior 3 · Lead 4.
  - Tope por nivel de inglés de la habilidad: A1–A2 → 1 · B1 → 2 · B2+ → 3.
  - Un senior con A2 recibe escenarios técnicos básicos. El reto siempre es el inglés, nunca entender lo técnico.
- El stack del onboarding solo da vocabulario y nombres realistas ("the React component", "the SQL query"). Nunca se pide saber programar.
- **Nunca** se generan preguntas que evalúen conocimiento técnico.

## 6. Tips profesionales

Consejos de **habilidades blandas para el trabajo en software**, no de código. Aparecen como "💡 Tip" al final de los pasos y en los apuntes. Catálogo en `tips` (editable en el panel), cada tip con mundo, nivel de experiencia y roles.

Ejemplos:

- Un buen update de daily dura menos de un minuto: qué hiciste, qué harás, qué te bloquea.
- Pide ayuda después de haber intentado algo, y cuenta qué intentaste.
- Para decir "no" a un plazo, ofrece una alternativa: "I can deliver X by Friday, or the full feature next Wednesday".
- En chat asíncrono, escribe el mensaje completo de una vez; no solo "Hi" y esperar.
- Antes de una demo, prepara el caso feliz y ten un plan B si algo falla.
- Al recibir feedback en un code review, agradece y pregunta si algo no queda claro; no lo tomes personal.

Los tips se eligen según el mundo, el rol y la seniority. Ninguno se repite antes de mostrar todos los de ese mundo.
