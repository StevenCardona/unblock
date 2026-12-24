# 15 — Pedagogía

[← Directorio](README.md)

Por qué la app enseña como enseña. Cada principio dice dónde se aplica.

| Principio | Qué dice | Dónde se aplica |
| --- | --- | --- |
| **Aprendizaje basado en tareas (TBLT)** | Se aprende mejor resolviendo tareas reales con el idioma que estudiando reglas aisladas | Cada paso termina en una tarea real de trabajo ([`06`](06-curriculo-y-mundos.md) §4); la gramática aparece cuando la tarea la necesita |
| **Bloques léxicos (lexical approach)** | Los hablantes usan frases hechas ("I'm blocked by…", "Could you walk me through…?") más que reglas | Frases clave en cada paso, que se guardan y se repasan |
| **Input comprensible (i+1)** | El contenido debe estar un poco por encima del nivel actual | Ejercicios al subnivel de cada habilidad; la calibración ajusta |
| **Zona de dificultad óptima** | Un acierto de ~80–85% mantiene el reto sin frustrar | El motor ajusta según el dominio ([`07`](07-personalizacion.md)); "está muy fácil" ofrece el examen |
| **Práctica de recuperación** | Recordar activamente fija más que releer | Repaso con producción (escribir o decir), no solo reconocer |
| **Repaso espaciado** | Repasar justo antes de olvidar | FSRS con frases, errores y guardados ([`07`](07-personalizacion.md) §4) |
| **Intercalado** | Mezclar habilidades y temas en una sesión mejora la transferencia | Cada paso mezcla escuchar, leer, escribir y hablar sobre el mismo contexto |
| **Hipótesis de output (Swain)** | Producir obliga a notar lo que falta | Todo paso tiene producción escrita o hablada |
| **Feedback correctivo enfocado** | Pocas correcciones, claras e inmediatas, con reintento | Máximo 2–3 correcciones, versión corregida y "Reintentar" ([`05`](05-ejercicios.md) §3) |
| **Filtro afectivo (Krashen)** | La ansiedad bloquea el aprendizaje | Sin vidas, tono amable, más tiempo de preparación para quien se bloquea, practicar con la app sin público |
| **Currículo en espiral** | Volver a los mismos temas con más profundidad | 10 mundos que se repiten en cada temporada con más complejidad |
| **Objetivos "puedo…" (MCER / GSE)** | El progreso se mide en lo que la persona puede hacer | `can_do_statements` por subnivel, habilidad y mundo |
| **Shadowing** (F2) | Repetir encima de un audio mejora la pronunciación y el ritmo | Ejercicio `SHADOWING` |
| **Microaprendizaje** | Sesiones cortas y diarias ganan a sesiones largas y esporádicas | Pasos de 5–10 min, meta diaria, racha |
| **Errores típicos de L1** | Los hispanohablantes cometen errores predecibles | Taxonomía de errores, fichas de conceptos con "errores típicos de hispanohablantes" y pistas en los prompts |

## Errores típicos de hispanohablantes (semilla de la taxonomía)

- Omitir el sujeto: "Is working" → "It is working".
- "I have 25 years" → "I'm 25". "I have 5 years working" → "I've been working for 5 years".
- Falsos amigos: *actually* (en realidad), *eventually* (finalmente), *assist* (ayudar), *library* (biblioteca, no librería), *sensible* (sensato).
- "Explain me" → "Explain to me". "Depend of" → "depend on".
- Adjetivos en plural: "differents" → "different".
- *Make* vs *do*, *say* vs *tell*, *since* vs *for*.
- Pronunciación: /v/ y /b/, /θ/ y /ð/ (*think*, *this*), vocales largas y cortas (*ship* / *sheep*), la "e" inicial ("estatus" por *status*), consonantes finales, terminación *-ed*.
- Orden de las preguntas: "What you are doing?" → "What are you doing?".
- Gerundio después de preposiciones: "before to start" → "before starting".

## Lo que la app no hace (por diseño)

- No enseña gramática con listas de reglas sin contexto.
- No traduce todo: a medida que sube el nivel, sube el porcentaje de inglés de la interfaz y del feedback (`english_ratio`).
- No castiga los errores.
