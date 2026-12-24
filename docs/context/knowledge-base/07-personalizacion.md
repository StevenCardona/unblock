# 07 — Personalización

[← Directorio](README.md)

La personalización tiene dos piezas con responsabilidades separadas (D-12):

- **Motor de reglas (código propio, determinista y con pruebas):** decide **qué** practica el usuario hoy.
- **IA:** genera **el contenido** exacto que el motor pidió y califica las respuestas.

Así el camino es personal, pero predecible, medible y barato.

## 1. Entradas del motor

| Fuente | Qué aporta |
| --- | --- |
| `skill_levels` + dominio | Subnivel y dominio por habilidad; cuál es la más débil |
| `error_bank` | Errores frecuentes y recientes por categoría |
| `srs_items` | Tarjetas de repaso que vencen hoy |
| `can_do_mastery` | Objetivos del mundo actual aún no dominados |
| `user_profiles` | Rol, seniority, metas, contextos, minutos diarios, fecha meta, cómo se siente al hablar |
| `user_world_progress` | Mundo y paso actuales |
| Historial reciente | Tipos de ejercicio de los últimos días (para variar) y 👎 dados |

## 2. Plan diario

Se genera **la noche anterior** (02:00 hora local del usuario) en una tarea de segundo plano, y también bajo demanda si no existe al abrir la app. Así, al entrar, todo está listo.

**Composición según los minutos diarios:**

| Minutos | Contenido del plan |
| --- | --- |
| 5 | 1 paso corto (3 ejercicios) **o** 1 repaso, según lo que venza |
| 10 | 1 paso (4 ejercicios) + repaso corto (3 tarjetas) |
| 20 | 2 pasos + repaso (5 tarjetas) |
| 30 | 3 pasos + repaso (8 tarjetas) |

**Reparto de habilidades dentro de los pasos (valores iniciales):**

- 40% a la habilidad más débil (menor subnivel; en empate, menor dominio).
- 25% a la segunda más débil.
- 35% repartido entre las otras dos.
- ~10% de los ejercicios son repaso de subniveles anteriores.
- Ninguna habilidad queda en 0 en un plan de 10 minutos o más.

**Reglas extra:**

- Al menos 1 ejercicio por paso incluye un error del banco que toca practicar.
- No se repite el mismo tipo de ejercicio más de 2 veces seguidas.
- Si `speaking_feeling` es 😰 o 🥶, los primeros 7 días los ejercicios hablados tienen +10 s de preparación y el feedback es más suave.
- Si hay fecha meta en < 21 días, el mundo relacionado con el motivo sube a prioridad.
- El plan del día es una sugerencia: el usuario puede jugar más pasos del mapa cuando quiera.

**Cumplimiento:** el día cuenta como cumplido cuando se alcanza la meta de XP diaria (ver [`09-gamificacion.md`](09-gamificacion.md) §2). `daily_plans` guarda el plan, lo hecho y si se cumplió.

## 3. Banco de errores

Cada corrección de la IA se clasifica en una **categoría** de una taxonomía fija (`error_categories`, editable en el panel):

| Grupo | Categorías (ejemplos) |
| --- | --- |
| Gramática | `verb-tense`, `subject-verb-agreement`, `articles`, `prepositions`, `word-order`, `plurals`, `modals`, `questions`, `conditionals`, `passive` |
| Vocabulario | `wrong-word`, `false-friend` (ej. *actually* ≠ actualmente), `collocation`, `register` (demasiado informal o formal), `tech-term` |
| Escritura | `spelling`, `punctuation`, `capitalization` |
| Pronunciación | `phoneme-th`, `phoneme-v-b`, `vowel-length`, `final-consonant`, `word-stress`, `intonation`, `silent-letter` |
| Comprensión | `missed-detail`, `missed-main-idea`, `wrong-inference` |
| Discurso | `task-not-answered`, `too-short`, `coherence`, `politeness` |

Por usuario y categoría se guarda: conteo total, conteo en los últimos 14 días, último ejemplo (lo que dijo → corrección), última vez visto y estado (`active`, `improving`, `mastered`).

- **`improving`:** 3 usos correctos seguidos de esa estructura después del último error.
- **`mastered`:** sin errores de esa categoría en 30 días con al menos 5 oportunidades.

Los errores de hispanohablantes más comunes se usan como pistas en los prompts.

## 4. Repaso espaciado

- Algoritmo **FSRS** (el de Anki moderno), con la librería `ts-fsrs`.
- **Qué entra como tarjeta (`srs_items`):**
  - Las frases clave de cada paso.
  - Cada error nuevo, con su corrección.
  - Todo lo que el usuario guarda con ⭐ (ver [`08-estudio.md`](08-estudio.md) §4).
  - Las palabras del glosario que marque como favoritas.
- **Formato:** cada tarjeta se practica con un `PHRASE_REVIEW` cuyo formato rota (completar, elegir, escribir, decir). No es siempre la misma pregunta.
- **Calificación FSRS:** puntaje < 60 → *Again* · 60–79 → *Hard* · 80–94 → *Good* · ≥ 95 → *Easy*.

## 5. Práctica a pedido (fase 2)

El usuario escribe lo que necesita ("mañana tengo entrevista para backend", "quiero practicar correos a clientes") y se le arma una sesión de 3–5 ejercicios a su nivel. Da XP y alimenta el banco de errores, pero no avanza el mapa ni cuenta para el dominio. Beneficio candidato a plan de pago (`practice_on_demand`).

## 6. Perfil de comunicación (cómo le habla la app)

La app adapta el tono de todo lo que genera (guías, feedback, notificaciones) a cada usuario. Se guarda en `communication_profiles`:

| Campo | Valores | Inicio |
| --- | --- | --- |
| `formality` | `casual` · `neutral` · `formal` | `neutral` |
| `regionalisms` | Lista de expresiones del usuario que se pueden reflejar (ej. "parce", "chévere", "genial") | Vacía |
| `emoji_level` | `none` · `low` · `medium` | `low` |
| `humor` | `off` · `light` | `light` |
| `english_ratio` | 0–100: % de inglés en los textos de la app cuando la interfaz está en español | Según el nivel promedio: A1 10 · A2 20 · B1 35 · B2 50 · C1 70 |
| `correction_style` | `gentle` (máximo 2 correcciones) · `standard` (máximo 3) | `standard`; `gentle` si `speaking_feeling` es 😰 o 🥶 |
| `motivators` | Frases de sus metas y su motivación (ej. "trabajo remoto en USD", "entrevista el 15") | Desde el onboarding |

**Cómo aprende:**

- Una tarea de segundo plano analiza el texto libre del usuario (onboarding `about_me`, respuestas abiertas en español, mensajes de feedback 👎) **cada 10 textos nuevos o una vez por semana**, y actualiza el perfil.
- Solo usa lo que el usuario escribió, nunca suposiciones por país o nombre.
- Reglas fijas: nunca groserías, aunque el usuario las use; los regionalismos se reflejan con moderación (máximo 1 por mensaje); siempre respeta el "tú".
- En la interfaz en inglés, el tono se adapta igual, en inglés sencillo.

## 7. Memoria del usuario

La app recuerda lo importante para personalizar el contenido y los mensajes:

| Tipo | Ejemplo | Fuente |
| --- | --- | --- |
| `fact` | "Trabaja con React en una fintech", "Su jefe es de Estados Unidos" | Onboarding, respuestas abiertas |
| `event` | "Tiene entrevista el 2027-01-15" | Respuestas, fecha meta |
| `preference` | "Prefiere escenarios de clientes" | 👍/👎, comportamiento |
| `session_summary` | "Practicó el daily, le costó el pasado, se sintió mejor al final" | Al cerrar cada sesión |

- Se extrae en segundo plano (`memory.extract`) y se guarda en `user_memories` con un vector (pgvector) para recuperar lo relevante.
- Los recuerdos relevantes se incluyen en los prompts de generación y de tono. Máximo 5 por llamada.
- Los eventos con fecha vencida se archivan.
- **El usuario ve y borra sus recuerdos** en Perfil → "Lo que la app sabe de mí" (ver [`13-privacidad-y-datos.md`](13-privacidad-y-datos.md) §5).
