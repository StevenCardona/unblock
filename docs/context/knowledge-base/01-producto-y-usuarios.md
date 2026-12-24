# 01 — Producto y usuarios

[← Directorio](README.md)

## 1. Visión

**Unblock enseña el inglés que un profesional de tecnología necesita para trabajar**, no el inglés genérico de turista. Lo hace como un videojuego personal: mide dónde está cada persona en cada habilidad, le arma un camino propio, la acompaña todos los días y le demuestra que avanza.

La promesa al usuario: *"En pocos minutos al día vas a poder hablar en tu daily, escribir en Slack y responder a tu cliente sin bloquearte."*

## 2. Para quién

**Público principal:** hispanohablantes mayores de 18 años que trabajan, o quieren trabajar, en tecnología. El arranque es en Colombia, pero el producto es para cualquier país de habla hispana: el español es neutro por defecto (ver §6).

| Rol (lista del onboarding) | Ejemplo de lo que necesita |
| --- | --- |
| Frontend / Backend / Fullstack / Mobile | Explicar avances y bloqueos en el daily, discutir un PR, preguntar dudas al tech lead |
| QA | Escribir reportes de bug claros, explicar pasos para reproducir |
| Data / BI | Explicar por qué cambió una métrica, presentar un dashboard |
| DevOps / Cloud | Comunicar un incidente, explicar un cambio de infraestructura |
| Analista de requerimientos | Entrevistar al cliente, confirmar requerimientos por correo |
| Soporte | Responder tickets y llamadas de clientes, calmar a un cliente molesto |
| Implementador | Explicar una configuración, guiar una capacitación |
| PM / Scrum | Facilitar reuniones, negociar alcance y fechas |
| UX / UI | Presentar diseños, recibir feedback |
| Estudiante | Prepararse para entrevistas y primer empleo |
| Otro | Contexto general de oficina en una empresa de tecnología |

**Personas de referencia:**

| Persona | Situación | Qué haría la app |
| --- | --- | --- |
| Desarrollador semi-senior, 4 años de experiencia | Lee bien y entiende, pero casi no sabe escribir y se enreda al dar respuestas puntuales en las reuniones | Reading alto, writing bajo: el camino pone más writing y respuestas habladas cortas con tiempo |
| QA junior | Quiere su primer trabajo remoto | Escenarios simples, mundos de entrevista y reportes de bug |
| Soporte en un call center bilingüe | Entiende acentos con dificultad | Mucho listening con acentos variados y respuestas habladas |
| Lead técnico | Habla bien, pero quiere sonar profesional en reuniones con clientes | Niveles altos, foco en precisión, cortesía y presentaciones |

## 3. Propuesta de valor (qué nos diferencia)

1. **Inglés de trabajo en tecnología.** Escenarios reales por rol, no frases sueltas.
2. **Nivel por habilidad.** Se sabe exactamente qué está débil y el camino se enfoca ahí.
3. **Personalización real con IA.** Cada ejercicio se genera para esa persona: su nivel por habilidad, su rol, sus errores frecuentes, sus metas.
4. **Se siente como un juego.** Mundos, avatar, guías, puntos, rachas, misiones, cofres.
5. **Sin miedo a hablar.** Practicar con la app no da vergüenza; es el mejor lugar para el que "se bloquea".
6. **Teoría + práctica.** No solo se juega: la sección Estudio guarda conceptos, apuntes, glosario y favoritos para repasar.

## 4. Qué tomamos de otras plataformas

| Plataforma | Qué tomamos | Qué evitamos |
| --- | --- | --- |
| Duolingo | Camino visual, lecciones cortas, XP, rachas con protector, cofres, misiones, tono cercano en notificaciones | Contenido genérico, frases sin contexto, vidas |
| EF English Live | Subniveles dentro de cada nivel MCER para sentir avance frecuente | Rigidez de academia |
| Wall Street English | Validación al final de cada bloque (nuestro reto final de mundo) | — |
| Cambridge Linguaskill / Versant / EF SET | Evaluación adaptativa y por habilidad, con tiempo | — |
| Lingoda Sprint | Retos de constancia con premio (fase futura) | — |
| Speak / Praktika / Loora | Producción hablada con IA y role-plays | Conversación libre sin estructura |
| ELSA Speak | Pronunciación calificada por sonido | Enfocarse solo en pronunciación |
| Busuu / Babbel | Repaso espaciado, escenarios de la vida real | Lecciones largas |
| Platzi English | Valida el nicho: inglés para tecnología en Latam | — |

## 5. Principios de producto

1. **El inglés es el foco.** Lo técnico es solo el escenario. Nunca se enseña programación.
2. **Personal siempre.** Dos usuarios nunca deberían ver el mismo camino.
3. **Lo débil primero, sin frustrar.** El motor apunta a lo débil, pero mantiene un acierto del 80–85% (ver [`15-pedagogia.md`](15-pedagogia.md)).
4. **Corto y diario.** Sesiones de 5 a 15 minutos. La constancia gana sobre la intensidad.
5. **Premiar, no castigar.** No hay vidas. Equivocarse cuesta nada; acertar da puntos.
6. **Feedback que se pueda usar.** Máximo 2 o 3 correcciones por respuesta, siempre con la versión corregida y la opción de reintentar.
7. **El servidor decide.** Niveles, puntajes, XP, desbloqueos y planes se calculan en el backend; el frontend solo muestra.
8. **Todo número es configurable.** Umbrales, XP, gemas y tiempos viven en `app_settings`, editables desde el panel.
9. **Nada se borra del historial** del aprendizaje (salvo que el usuario pida borrar su cuenta, ver [`13-privacidad-y-datos.md`](13-privacidad-y-datos.md)).
10. **Un concepto, un nombre.** Ver [`glosario.md`](glosario.md).

## 6. Tono

- **Cercano, motivador y claro**, de "tú". Como un buen coach: celebra, anima, nunca regaña ni se burla.
- **Neutro al inicio:** español sin regionalismos. Con el tiempo se adapta a cómo escribe cada usuario (ver [`07-personalizacion.md`](07-personalizacion.md) §6). Si el usuario escribe "parce", la app puede ir sonando más cercana. Si escribe formal, se mantiene formal.
- **Breve:** textos cortos y fáciles, también en la interfaz en inglés.
- **Nunca:** groserías, sarcasmo, culpa ("nos decepcionaste"), presión falsa o mentiras sobre el progreso.

## 7. Qué NO es (en el MVP)

- No es un curso con profesores humanos ni clases en vivo.
- No enseña programación ni evalúa conocimientos técnicos.
- No enseña otros idiomas.
- No es una red social (lo social viene después: [backlog de fase 2](../../specs/README.md#phase-2-backlog)).
- No es una app nativa: es una PWA.
- No certifica oficialmente el nivel MCER. Los niveles son una estimación de la app.
