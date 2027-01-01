# 03 — Onboarding

[← Directorio](README.md)

## 1. Reglas

- Ocurre **una sola vez**, justo después del registro, con el usuario ya creado en la base de datos.
- No se puede usar la app sin completarlo. Si cierra a la mitad, al volver retoma en la pregunta donde quedó (las respuestas se guardan pregunta a pregunta).
- Duración objetivo: **~3 minutos**. Una pregunta por pantalla, con barra de progreso y botón "Atrás".
- Las preguntas, sus opciones y su orden viven en la base de datos (`onboarding_questions`, `onboarding_options`) y se editan desde el panel. Cambiar una pregunta no exige código.
- Las respuestas se guardan en `onboarding_answers` (crudo) y se **proyectan** a columnas de `user_profiles` (lo que el motor usa). Ver [`../data-model.md`](../data-model.md).
- Algunas respuestas se pueden cambiar después desde el perfil (marcadas con ✏️ en la tabla).

## 2. Tipos de pregunta

| Tipo | Cómo se ve | Validación |
| --- | --- | --- |
| `single` | Tarjetas grandes con ícono; se elige una | Obligatoria salvo que diga opcional |
| `multi` | Tarjetas pequeñas (chips); se eligen varias | Mínimo 1; máximo según la pregunta |
| `open` | Campo de texto (y micrófono si la pregunta lo permite) | Longitud mínima y máxima |
| `slider` | Barra de 1 a 5 con descripción de cada punto | Obligatoria |
| `date` | Selector de fecha | Según la pregunta |
| `time` | Selector de hora | Obligatoria |

## 3. Las preguntas

| # | Clave | Pregunta | Tipo | Opciones / validación | Para qué se usa |
| --- | --- | --- | --- | --- | --- |
| 1 | `display_name` ✏️ | ¿Cómo quieres que te llamemos? | open | 2–30 caracteres; precargado con el nombre de Google | Saludos y mensajes |
| 2 | `birth_date` | ¿Cuál es tu fecha de nacimiento? | date | Debe ser ≥ 18 años (ver [`02-cuenta-y-acceso.md`](02-cuenta-y-acceso.md) §7) | Edad mínima |
| 3 | `country` ✏️ | ¿Desde qué país nos escribes? | single | Los 20 países con español como idioma oficial, Puerto Rico y "Otro"; precargado por la zona horaria | Zona horaria por defecto, métricas |
| 4 | `role` ✏️ | ¿Cuál es tu rol? | single | Frontend, Backend, Fullstack, Mobile, QA, Data/BI, DevOps/Cloud, Analista de requerimientos, Soporte, Implementador, PM/Scrum, UX/UI, Estudiante, Otro | Escenarios de los ejercicios |
| 5 | `seniority` ✏️ | ¿Cuánta experiencia tienes? | single | Estudiante, Junior (0–2 años), Semi-senior (2–5), Senior (5+), Lead | Complejidad técnica del escenario |
| 6 | `stack` ✏️ | ¿Con qué trabajas? | multi | Chips según el rol (ver §3.1). Máximo 8. Opcional | Vocabulario y escenarios |
| 7 | `goals` ✏️ | ¿Para qué quieres mejorar tu inglés? | multi | Conseguir trabajo remoto, Pasar entrevistas, Desenvolverme en mi trabajo actual, Ascender, Leer documentación, Hablar con clientes, Otro. **Máximo 3** | Orden de los mundos, mensajes de motivación |
| 8 | `contexts` ✏️ | ¿Dónde usas o usarás el inglés? | multi | Dailies y reuniones de equipo, Chat (Slack/Teams), Correos, Code review / feedback, Reuniones con clientes, Presentaciones y demos, Entrevistas, Documentación | Peso de cada mundo |
| 9 | `struggles` | ¿Qué te cuesta más? | multi | Entender cuando me hablan, Hablar sin bloquearme, Escribir correctamente, Vocabulario, Pronunciación, Gramática. Máximo 3 | Hipótesis inicial del motor (la prueba manda) |
| 10 | `speaking_feeling` | ¿Cómo te sientes cuando hablas en inglés? | single | 😎 Con confianza · 🙂 Bien, con algunos errores · 😰 Nervioso · 🥶 Me bloqueo | Graduar la presión: tiempos de preparación y tono del feedback |
| 11 | `self_level` | ¿Cómo crees que te va en cada habilidad? | slider ×4 | Escuchar, Hablar, Leer, Escribir; de 1 a 5, cada punto con un "puedo…" (ver §4) | Punto de partida de la prueba adaptativa |
| 12 | `target_date` ✏️ | ¿Tienes una fecha importante? (entrevista, evaluación, viaje) | date + single | Opcional: fecha de hoy en adelante + motivo (entrevista, evaluación o viaje) | Urgencia del plan, mensajes ("faltan 12 días") |
| 13 | `daily_minutes` + `reminder_time` ✏️ | ¿Cuánto tiempo al día quieres dedicarle y a qué hora te recordamos? | single + time | 5, 10, 20 o 30 min · hora local | Meta diaria y recordatorios |
| 14 | `about_me` | Cuéntanos un poco de ti. Si puedes, en inglés 😉 | open | 20–600 caracteres. Opcional pero recomendada | **Primera muestra de escritura** (nivel tentativo, primeros errores) y **primera muestra de tono** para el perfil de comunicación |
| 15 | `avatar` ✏️ | Crea tu personaje | constructor | Ver §5 | Avatar en el mapa y el perfil |
| 16 | `notifications_permission` | ¿Te avisamos para no perder tu racha? | — | Pide el permiso de notificaciones del navegador. Si dice que no, se usan correos | Recordatorios |

La pantalla de la pregunta 16 explica, antes del permiso del navegador, por qué conviene aceptar.

### 3.1 Opciones de `stack` por rol

| Rol | Opciones |
| --- | --- |
| Frontend | React, TypeScript, Angular, Vue, CSS, Next.js, Tailwind, Testing, Figma, Git |
| Backend | Node.js, Java, Python, C# / .NET, PHP, Go, SQL, Docker, AWS, Git |
| Fullstack | React, Angular, Vue, TypeScript, Node.js, Java, Python, C# / .NET, SQL, Docker |
| Mobile | Kotlin, Swift, Flutter, React Native, Android Studio, Xcode, Firebase, Git |
| QA | Selenium, Cypress, Playwright, Postman, Appium, JMeter, SQL, Jira |
| Data / BI | SQL, Python, Power BI, Tableau, Excel, Spark, Airflow, dbt |
| DevOps / Cloud | AWS, Azure, Google Cloud, Docker, Kubernetes, Terraform, Linux, Jenkins, GitHub Actions |
| Analista de requerimientos | Jira, Confluence, SQL, BPMN, UML, Figma, Excel, Postman |
| Soporte | ServiceNow, Zendesk, Jira, Windows, Linux, Active Directory, SQL, Excel |
| Implementador | SAP, Salesforce, SQL, Excel, Postman, Power BI, Jira |
| PM / Scrum | Jira, Confluence, Trello, Azure DevOps, Notion, Miro, Excel |
| UX / UI | Figma, FigJam, Adobe XD, Illustrator, Photoshop, Maze, Hotjar, HTML / CSS |
| Estudiante | Python, Java, JavaScript, HTML / CSS, C++, SQL, Git |
| Otro | Excel, Jira, SQL, Notion, Google Workspace, Git |

Si la persona cambia de rol, se le vuelve a preguntar con qué trabaja.

## 4. Descripciones de los sliders (pregunta 11)

| Punto | Escuchar | Hablar | Leer | Escribir |
| --- | --- | --- | --- | --- |
| 1 | Entiendo palabras sueltas | Digo frases muy básicas | Entiendo palabras sueltas | Escribo palabras y frases cortas |
| 2 | Entiendo frases lentas y claras | Me presento y respondo preguntas simples | Entiendo textos cortos y simples | Escribo mensajes cortos con errores |
| 3 | Sigo una conversación de trabajo si es clara | Explico mi trabajo, aunque me enredo | Entiendo correos y tickets | Escribo correos simples de trabajo |
| 4 | Entiendo reuniones con algunos acentos | Participo en reuniones con fluidez | Leo documentación sin problema | Escribo con claridad y pocos errores |
| 5 | Entiendo casi todo, incluso rápido | Hablo con soltura sobre casi cualquier tema | Leo cualquier cosa | Escribo con estilo profesional |

Cada punto se traduce a un subnivel inicial para la prueba: 1 → A1.2, 2 → A2.2, 3 → B1.2, 4 → B2.2, 5 → C1.1.

## 5. Avatar

- **MVP:** constructor 2D con piezas: forma de cara, tono de piel, peinado y color, ojos, cejas, vello facial, gafas, ropa y color, accesorio. Todo desbloqueado salvo los ítems de tienda. También se eligen la expresión y el color de fondo, y hay un botón "Aleatorio". Quien no lo haya creado tiene un personaje por defecto.
- **Fase 2:** "Créalo desde una foto" con IA (ver [`14-ia.md`](14-ia.md) y [`13-privacidad-y-datos.md`](13-privacidad-y-datos.md) §4). La foto original se borra apenas se genera el personaje.
- El avatar se guarda como configuración (JSON de piezas) y se renderiza en el cliente.

## 6. Al terminar

1. Se calcula la **hipótesis inicial**: subnivel tentativo por habilidad desde el slider. En el MVP la muestra de escritura se guarda, pero no lo cambia: decide la prueba de nivel.
2. Se acreditan las **gemas iniciales** y se activa el **tutorial guiado** (ver [`09-gamificacion.md`](09-gamificacion.md) §8).
3. El usuario llega al **Home en modo exploración** (ver [`04-evaluacion-y-niveles.md`](04-evaluacion-y-niveles.md) §3.1).
