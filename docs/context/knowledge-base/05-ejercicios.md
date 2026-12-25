# 05 — Ejercicios

[← Directorio](README.md) · Calificación con IA: [`14-ia.md`](14-ia.md)

## 1. Cómo se construye un ejercicio

- **Plantilla** (`exercise_templates`): define el tipo, las habilidades que mide y su reparto, los tiempos, la rúbrica y el prompt de generación. Se edita en el panel.
- **Ejercicio** (`exercises`): una instancia generada por la IA desde una plantilla, con el pedido exacto del motor (subnivel, mundo, rol, objetivo can-do, errores a incluir). Se guarda en JSON validado con esquema.
- **Intento** (`attempts`): la respuesta del usuario, su puntaje por habilidad, el feedback, la duración y las alertas.
- **Pool compartido:** un ejercicio generado se puede reutilizar con otro usuario del mismo subnivel, rol y mundo que no lo haya visto. Ahorra costo de IA. Los ejercicios que dependen de los errores personales no se comparten.

## 2. Catálogo de tipos

Leyenda: **MVP** = entra en el MVP · **F2** = fase 2.

| Código | Fase | Qué ve y hace el usuario | Habilidades (reparto) | Tiempo | Cómo se califica |
| --- | --- | --- | --- | --- | --- |
| `LISTEN_CHOICE` | MVP | Escucha un audio corto (diálogo de trabajo) y elige la respuesta correcta entre 3–4 | L 100% | Audio ≤ 40 s, máximo 2 reproducciones; 30 s para responder | Automático (correcta o no) |
| `LISTEN_EXPLAIN` | MVP | Escucha un audio y explica con sus palabras qué se dijo (escrito; hablado en F2) | L 70% · W 30% | Audio ≤ 45 s, máximo 2 reproducciones; 2 min | IA con rúbrica: cubre las ideas clave (L), claridad y corrección (W) |
| `LISTEN_ANSWER` | MVP | Escucha una pregunta (ej. el PM: "Why is the ticket delayed?") y responde **hablando** | L 30% · S 70% | 20 s para pensar + 45 s para responder (60 s desde B2) | STT → IA con rúbrica: responde lo preguntado (L), fluidez, gramática y vocabulario (S); pronunciación con el servicio de pronunciación |
| `SCREEN_QUESTION_SPOKEN` | MVP | Lee una pregunta en pantalla y responde **hablando** | S 85% · R 15% | 20 s + 45 s | Igual que la anterior |
| `READ_ALOUD` | MVP | Lee en voz alta un texto en pantalla (1–3 frases) | S 100% (pronunciación) | Hasta 30 s | Servicio de pronunciación: precisión, fluidez, completitud; marca palabras y sonidos fallidos |
| `DICTATION` | MVP | Escucha una frase y la escribe exactamente | L 50% · W 50% | Máximo 3 reproducciones; 90 s por frase | Automático: distancia de palabras contra el texto original (mayúsculas y puntuación pesan poco). Errores clasificados por la IA |
| `READING_COMPREHENSION` | MVP | Lee un texto de trabajo (correo, ticket, documentación, chat) y responde 3–5 preguntas: V/F, selección o abierta corta | R 100% (las abiertas: R 80% · W 20%) | Texto según nivel (A1: 60 palabras … C1: 350); 1 min por pregunta | V/F y selección: automático. Abiertas: IA con rúbrica |
| `WRITE_TASK` | MVP | Redacta un texto real: mensaje de Slack, correo, descripción de ticket, comentario de PR, párrafo de documentación | W 100% | Según nivel (A1: 20–40 palabras … C1: 150–250); 3–8 min | IA con rúbrica: cumple la tarea, gramática, vocabulario, coherencia, registro; versión corregida + errores clasificados |
| `SENTENCE_BUILD` | MVP | Construye oraciones: ordenar palabras (A1–A2) o escribir 2–3 oraciones con palabras o frases dadas sobre un tema | W 100% | 2–4 min | Ordenar: automático. Libre: IA con rúbrica |
| `PHRASE_REVIEW` | MVP | Repaso de una frase o error del repaso espaciado: completar, traducir, elegir o decir la frase | Según la tarjeta | 30–60 s | Automático o IA, según el formato; actualiza el repaso espaciado |
| `SHADOWING` | F2 | Escucha una frase y la repite encima del audio | S 80% · L 20% | Duración del audio × 1,5 | Servicio de pronunciación |
| `CHAT_SIMULATION` | F2 | Chat tipo Slack con un compañero ficticio que responde en tiempo real (4–6 turnos) | W 70% · R 30% | 30–90 s por turno | IA califica la conversación completa con rúbrica |
| `ROLEPLAY_VOICE` | F2 | Conversación hablada por turnos con un personaje (reunión, llamada con cliente) | S 70% · L 30% | 45 s por turno, 4–6 turnos | STT + IA + pronunciación |

**En el reto final de cada mundo (MVP)** se encadenan 3–4 ejercicios del mundo con una historia (ej. "El cliente reporta un bug: lee su correo → respóndele por escrito → explícale la solución hablando en la llamada").

## 3. Feedback (después de cada ejercicio)

1. **Puntaje** 0–100 y cómo se reparte por habilidad.
2. **Lo que hiciste bien** (una línea).
3. **Máximo 3 correcciones**, las más importantes según el subnivel: lo que dijo o escribió → la forma correcta → explicación breve en el idioma de la interfaz.
4. **Versión corregida completa** (escritura y transcripción hablada).
5. En pronunciación: palabras resaltadas en rojo o amarillo, con 🔊 para escuchar la forma correcta.
6. Acciones: **⭐ Guardar** (el ejercicio, una frase o una corrección; ver [`08-estudio.md`](08-estudio.md)) · **📖 Ver concepto** · **↻ Reintentar** (los de producción, una vez; el reintento no cambia el puntaje del paso pero da 5 XP) · **👍/👎** (calificar el ejercicio; el 👎 pide un motivo opcional).

Los errores detectados se clasifican (ver [`07-personalizacion.md`](07-personalizacion.md) §3) y van al banco de errores.

## 4. Integridad (antitrampa)

| Medida | Práctica (pasos, repaso) | Prueba de nivel y examen |
| --- | --- | --- |
| Salir de la pestaña o perder el foco (Page Visibility API + `blur`) | Se registra. Primer aviso amable; no afecta el puntaje | > 5 s fuera: el ítem queda en 0. 3 salidas: la sección se invalida |
| Pegar texto en campos de escritura | Bloqueado | Bloqueado |
| Corrector ortográfico y autocompletado del navegador | Desactivados en campos de ejercicio (`spellcheck=false`, `autocomplete=off`, `autocorrect=off`) | Igual |
| Temporizador | Visible; al terminar se envía lo que haya | Igual |
| Ritmo de escritura anómalo (bloques grandes de texto de golpe) | Se registra como alerta | Se registra; el ítem se marca para revisión |
| Repetir el audio | Límite por tipo | Límite por tipo |
| Pantalla completa | No | Se pide al iniciar; si el navegador no la permite (iPhone), se sigue sin ella (D-63) |

- Las alertas se guardan en `integrity_events`. Los intentos con alertas graves **no cuentan para el dominio** (ver [`04-evaluacion-y-niveles.md`](04-evaluacion-y-niveles.md) §4).
- No se puede impedir que alguien use otro dispositivo. Por eso las respuestas habladas con tiempo y las recompensas por constancia pesan más que las notas.

## 5. Audio

- Se graba en el navegador con MediaRecorder: Opus/WebM en Chrome, Edge y Firefox; AAC/MP4 en Safari. El backend acepta ambos.
- Duración máxima por respuesta: la del tipo + 5 s. Tamaño máximo: 2 MB.
- Se sube **directo al almacenamiento** con una URL firmada de corta duración (ver [`../backend/integrations.md`](../backend/integrations.md) §1). Después el backend lo transcribe y lo califica.
- Antes del primer ejercicio hablado de cada sesión se verifica el permiso del micrófono. Si falla: guía para activarlo y la opción "No puedo hablar ahora", que cambia los ejercicios hablados de esa sesión por equivalentes escritos o de escucha. Esa sesión no cuenta para el dominio de Speaking.
- Retención: ver [`13-privacidad-y-datos.md`](13-privacidad-y-datos.md) §3.

## 6. Duración de un paso

Un paso tiene 3–6 ejercicios y dura 5–10 minutos. El motor elige cuántos según los minutos diarios del usuario (ver [`07-personalizacion.md`](07-personalizacion.md) §2).
