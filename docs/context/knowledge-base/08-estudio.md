# 08 — Estudio

[← Directorio](README.md)

La sección **Estudio** es la parte del "saber": teoría, apuntes, vocabulario y repaso. Complementa al mapa (la parte del "hacer"). Es una pestaña principal: **Mapa · Estudio · Perfil**.

## 1. Sub-secciones

| Sub-sección | Qué tiene | Se personaliza con |
| --- | --- | --- |
| **Para ti** (portada) | Lo recomendado hoy: conceptos de sus puntos débiles, repaso pendiente, últimos apuntes | Banco de errores, prueba de nivel, metas |
| **Conceptos** | Biblioteca de teoría (gramática y funciones) por nivel y mundo | Orden y resaltado según sus debilidades |
| **Mis apuntes** | Los apuntes generados al terminar cada paso, organizados por temporada → mundo → paso | Lo que pasó en cada paso |
| **Glosario** | Vocabulario técnico y de oficina, con 🔊 | Su rol y stack primero |
| **Guardados** | Todo lo que guardó con ⭐ | Él lo decide |
| **Mis errores** | Su banco de errores, visible y accionable | Sus intentos |
| **Repaso** | Sesiones de práctica generadas con guardados, errores y frases | Repaso espaciado |

## 2. Conceptos (teoría)

**Catálogo base compartido** (`concepts`): cada concepto es una ficha corta sobre un tema (ej. "Present perfect para dar status updates", "Preposiciones de tiempo: in/on/at", "Cómo sonar cortés en un correo").

Cada ficha tiene:

- Explicación sencilla en el idioma de la interfaz (máximo ~200 palabras).
- 3–5 ejemplos **en contexto de trabajo en tecnología**.
- **Errores típicos de hispanohablantes**: "I have 5 years working here" → "I've been working here for 5 years".
- Mini quiz de 3 preguntas (da XP).
- Nivel, habilidades, mundos relacionados y categorías de error relacionadas.

**Cómo se crea el catálogo:** la IA redacta un borrador por cada objetivo can-do y categoría de error. Un editor lo **revisa y aprueba en el panel** antes de publicarlo (D-15). Es contenido fijo y reutilizable: se genera una vez, no por usuario. Así se controlan la calidad y el costo.

**Cómo se personaliza:**

- La portada "Para ti" y el orden de la lista priorizan los conceptos ligados a **sus categorías de error activas**, a sus **habilidades más débiles** según la prueba y a los **mundos de sus metas**.
- Cada ficha muestra un bloque **"Tu caso"**, generado a partir de sus propios intentos: "En el paso 3 escribiste *I have 5 years working*; lo correcto es…". Solo aparece si tiene errores de esa categoría.
- Después de la prueba de nivel se crean sus primeras recomendaciones. Cada paso, examen o repaso nuevo las actualiza.

## 3. Mis apuntes (por paso)

Al terminar cada paso se generan automáticamente sus **apuntes** (`step_notes`). Así, lo que pasó en cada paso queda en la parte de teoría:

1. **Frases clave** del paso (con 🔊 y ⭐).
2. **Conceptos** usados en el paso (enlaces a las fichas).
3. **Tus errores en este paso**: lo que hiciste → la corrección → enlace al concepto.
4. **Tu mejor respuesta** del paso (su texto o transcripción corregida).
5. **💡 Tip** profesional que se mostró.

**Organización:**

- Temporada → Mundo → Paso 1, Paso 2…, con un buscador.
- Los apuntes del reto final y de la prueba de nivel también quedan aquí ("Prueba de nivel — 21 dic 2026").
- **Conceptos generales** del mundo (los de todos sus pasos) aparecen arriba de cada mundo.

## 4. Guardados (⭐)

Se puede guardar desde cualquier parte:

| Qué | Desde dónde |
| --- | --- |
| Palabra | Glosario, textos de los ejercicios (seleccionar palabra → ⭐) |
| Frase | Frases clave, feedback, apuntes |
| Ejercicio completo | Pantalla de feedback de cualquier ejercicio |
| Respuesta (intento) | Feedback: "Guardar mi respuesta y la corrección", sobre todo las que salieron mal |
| Concepto | Ficha del concepto |

- Cada guardado admite una **nota personal** (máximo 300 caracteres) y se puede quitar.
- **Lo guardado se convierte en práctica:** palabras, frases, respuestas y ejercicios guardados entran al repaso espaciado como tarjetas (ver [`07-personalizacion.md`](07-personalizacion.md) §4).
- **Un ejercicio guardado** se puede **"Practicar otra vez"**: la IA genera una variante nueva del mismo tipo, objetivo y nivel (no el mismo ejercicio, para que no se memorice la respuesta).
- **Una respuesta que salió mal** se practica con un ejercicio enfocado en esos errores.
- Filtros: tipo, mundo, fecha, "con nota".

## 5. Glosario

- **Catálogo** (`glossary_terms`): término, categoría (técnico, reuniones, correo, ágil, negocio…), significado en el idioma de la interfaz, ejemplo en contexto, nivel y roles.
- **🔊 Pronunciación:** cada término y su ejemplo tienen audio TTS. Se genera **una sola vez**, se guarda y se sirve desde caché para todos (ver [`14-ia.md`](14-ia.md)). Es la única voz fuera de los ejercicios (D-19).
- Se crea igual que los conceptos: borrador por IA, aprobado en el panel.
- Orden por defecto: términos de su rol y stack primero, luego por nivel.
- Las palabras nuevas que aparecen en los ejercicios y existen en el glosario se pueden tocar para ver la ficha.
- El glosario general se puede ver antes de la prueba de nivel.

## 6. Mis errores

- Lista de sus categorías de error con conteo, tendencia (↑ ↓ en 14 días), estado (`active` · `improving` · `mastered`) y último ejemplo.
- En cada categoría: **📖 Ver concepto** · **🎯 Practicar esto** (una sesión de 4 ejercicios enfocada en esa categoría, que da XP).
- Celebración cuando una categoría pasa a `mastered`.

## 7. Repaso

- **Repaso de hoy:** las tarjetas que vencen según el repaso espaciado (frases, errores, guardados). Un contador en la pestaña Estudio muestra cuántas hay.
- **Repaso libre:** elige un mundo, una categoría de error o "solo mis guardados".
- Las sesiones de repaso son `PHRASE_REVIEW` y variantes cortas, dan XP (ver [`09-gamificacion.md`](09-gamificacion.md)) y **cuentan para la racha**.

## 8. Conexiones con el juego

- Feedback de un ejercicio → **📖 Ver concepto** · **⭐ Guardar**.
- Ficha de un concepto → **🎯 Practicar esto**.
- La guía del mundo recomienda conceptos antes de un paso difícil: "Antes de este paso, mira *Past simple vs present perfect* (2 min)."
- Leer teoría **no da XP** (para que no se use para farmear), pero cuenta para misiones como "Estudia 1 concepto hoy". Los quizzes y repasos sí dan XP.
