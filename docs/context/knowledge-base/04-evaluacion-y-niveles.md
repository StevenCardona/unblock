# 04 — Evaluación y niveles

[← Directorio](README.md)

## 1. Habilidades

| Código | Habilidad | Qué mide |
| --- | --- | --- |
| `L` | Listening (escuchar) | Entender audio: idea general, detalles, intención |
| `S` | Speaking (hablar) | Pronunciación, fluidez, precisión y si responde lo que se pregunta |
| `R` | Reading (leer) | Entender textos de trabajo: idea, detalles, inferencia |
| `W` | Writing (escribir) | Gramática, vocabulario, claridad, registro (formal o informal) y ortografía |

Un ejercicio puede medir **varias habilidades**. Cada ejercicio define cómo se reparte su puntaje (ver [`05-ejercicios.md`](05-ejercicios.md)). Por ejemplo, el dictado reparte 50% L y 50% W.

## 2. Niveles y subniveles

Escala MCER de A1 a C1, cada nivel dividido en 3 subniveles: **15 subniveles por habilidad**.

```text
A1.1 A1.2 A1.3 │ A2.1 A2.2 A2.3 │ B1.1 B1.2 B1.3 │ B2.1 B2.2 B2.3 │ C1.1 C1.2 C1.3
```

- **Cada habilidad tiene su propio subnivel**, independiente de las demás. Ejemplo: Reading B2.1 · Listening B1.2 · Speaking B1.1 · Writing A2.1.
- **Cada ejercicio se genera al subnivel de la habilidad que mide.** Si mide varias, se usa el de la habilidad principal del ejercicio.
- **Rango general** (perfil y métricas) = promedio de los índices de las 4 habilidades, redondeado hacia abajo. Es solo informativo.
- C2 queda fuera del MVP.
- En código el subnivel es un entero de 1 (A1.1) a 15 (C1.3). La etiqueta se calcula.

### 2.1 Qué significa cada nivel en este producto (can-do)

| Nivel | Puede, en el trabajo… |
| --- | --- |
| A1 | Presentarse, decir su rol y su stack, entender instrucciones muy simples |
| A2 | Dar un update simple en el daily, escribir mensajes cortos, entender preguntas directas |
| B1 | Explicar un problema y su causa, escribir correos claros, seguir una reunión si es clara, pedir aclaraciones |
| B2 | Discutir soluciones, dar y recibir feedback, presentar su trabajo, entender acentos variados |
| C1 | Negociar, persuadir, manejar situaciones difíciles con clientes, escribir documentación con estilo |

Los objetivos detallados por subnivel y habilidad viven en `can_do_statements` (catálogo editable en el panel), basados en el MCER y la Global Scale of English de Pearson.

## 3. Prueba de nivel

### 3.1 Cuándo y cómo se llega

- Después del onboarding, el usuario llega al **Home en modo exploración**: ve el mapa con los mundos (bloqueados), las guías, la sección Estudio, su perfil, la tienda y sus gemas iniciales. Puede recorrer todo.
- Todo lo jugable muestra un candado y el llamado: **"Haz tu prueba de nivel para empezar tu camino"**. El botón está siempre visible en el Home.
- **Él decide cuándo hacerla.** No hay redirección forzada.
- Lo único que se puede hacer sin la prueba: explorar, personalizar el avatar, completar el tutorial de gemas, ver el glosario general y configurar el perfil.

### 3.2 Estructura (~10–12 minutos)

| Sección | Ítems | Tiempo aprox. | Notas |
| --- | --- | --- | --- |
| 0. Preparación (no cuenta) | Prueba de audio (escuchar un sonido) + prueba de micrófono (decir "Hello, my name is…") | 0:45 | Si el micrófono no funciona, se ofrece resolverlo o hacer Speaking después |
| 1. Listening | 4 ítems: 2 `LISTEN_CHOICE` + 1 `LISTEN_EXPLAIN` (escrito) + 1 adaptativo | ~2:30 | Cada audio se puede escuchar **máximo 2 veces** |
| 2. Reading | 1 texto corto de trabajo + 3 preguntas (V/F, selección, abierta corta) + 1 ítem adaptativo | ~2:30 | Texto al subnivel actual de la escalera |
| 3. Writing | 2 frases de `DICTATION` + 1 `WRITE_TASK` corto (mensaje de Slack o correo de 40–80 palabras) | ~3:00 | Sin pegar, sin corrector del navegador |
| 4. Speaking | 2 `READ_ALOUD` + 1 `LISTEN_ANSWER` (20 s para pensar, 45 s para responder) + 1 `SCREEN_QUESTION_SPOKEN` (20 s / 45 s) | ~3:00 | Se graba el audio |

El orden es fijo. Va de lo pasivo (escuchar y leer) a lo activo (escribir y hablar): eso baja la ansiedad.

### 3.3 Algoritmo adaptativo (escalera por habilidad)

1. **Inicio:** el subnivel tentativo de la habilidad sale del slider del onboarding (ver [`03-onboarding.md`](03-onboarding.md) §4).
2. Cada ítem se genera para el subnivel actual de la escalera de esa habilidad.
3. Resultado del ítem (0–100):
   - ≥ 80: sube 2 subniveles en el primer ítem y 1 en los siguientes.
   - 60–79: se queda.
   - < 60: baja 2 subniveles en el primer ítem y 1 en los siguientes.
4. Límites: mínimo A1.1, máximo C1.3.
5. **Resultado de la habilidad** = promedio de los subniveles de los ítems con puntaje ≥ 60, ponderado por puntaje. Si ningún ítem llegó a 60: un subnivel por debajo del más bajo intentado (mínimo A1.1).
6. **Confianza:** alta si los últimos 2 ítems quedaron a ±1 subnivel entre sí; baja en otro caso.

Los ítems que miden dos habilidades (dictado, `LISTEN_EXPLAIN`) aportan a ambas escaleras según su reparto.

### 3.4 Calibración inicial (después de la prueba)

Con pocos ítems por habilidad, la prueba es una estimación. Durante los primeros **20 intentos de cada habilidad**:

- Si el dominio (§4) es ≥ 90%, la habilidad sube 1 subnivel automáticamente, como máximo 2 veces.
- Si es < 50%, baja 1 subnivel automáticamente, como máximo 2 veces.

Se avisa con un mensaje: "Ajustamos tu nivel de Writing a A2.2 para que vayas a tu ritmo". Después de la calibración, el subnivel **nunca baja automáticamente**.

### 3.5 Resultado

Pantalla de resultados:

- Radar de las 4 habilidades.
- Subnivel de cada una con su descripción "puedes…".
- Fortaleza principal y lo que más se trabajará.
- Primeros errores detectados.
- Botón "Ver mi camino".

Al confirmar:

- Se crean `skill_levels`.
- Se carga el banco de errores inicial.
- Se generan el camino y el primer plan diario.
- Se desbloquea el primer paso.
- Se acreditan **50 XP + 100 gemas** por completar la prueba.

### 3.6 Reglas

- Se puede **salir entre secciones** y retomar después (las secciones completas se guardan). Si se sale a mitad de una sección, esa sección se reinicia con ítems nuevos.
- Antitrampa en la prueba (ver [`05-ejercicios.md`](05-ejercicios.md) §4): salir de la pestaña más de 5 s deja el ítem en 0; 3 salidas invalidan la sección.
- **Se puede repetir** cuando quiera. Tiempo de espera configurable (`placement_retake_cooldown_days`, valor inicial **0**). Es candidato a beneficio de pago (ver [`12-monetizacion.md`](12-monetizacion.md)).
- Repetirla **reemplaza** los subniveles de todas las habilidades (pueden subir o bajar) y reinicia la calibración. El historial guarda todos los resultados (`skill_level_history`).

## 4. Dominio (mastery)

Cada intento puntuado aporta a la habilidad o habilidades que mide.

- **Dominio de una habilidad** = promedio ponderado de los **últimos 15 puntajes** de esa habilidad **en su subnivel actual**. Los 5 más recientes pesan el doble.
- Solo cuentan los intentos de pasos del camino, del repaso y del reto final. No cuentan los de práctica a pedido (fase 2) ni los marcados con alerta de integridad.
- Además, por cada objetivo can-do se lleva `can_do_mastery` (mismo cálculo, por objetivo).

## 5. Progresión

| Evento | Regla (valores iniciales configurables) |
| --- | --- |
| Paso completado | Puntaje del paso ≥ 70%. ⭐ ≥ 70 · ⭐⭐ ≥ 85 · ⭐⭐⭐ ≥ 95. Se puede repetir para mejorar estrellas |
| Paso no aprobado | < 70%: "Casi. Repasemos y vuelve a intentarlo". Se puede reintentar de inmediato, con ejercicios nuevos |
| Mundo completado | Todos los pasos aprobados + **reto final** ≥ 75% |
| **Subir de subnivel** (dentro del nivel: .1 → .2 → .3) | **Automático** cuando el dominio es ≥ 80% con al menos 10 intentos en el subnivel actual. Celebración + 30 gemas |
| **Desbloquear el examen de nivel** (.3 → siguiente nivel .1) | Habilidad en .3 + dominio ≥ 80% (mínimo 10 intentos) + XP ganada desde que la habilidad entró a su nivel actual ≥ umbral (A1: 1.500 · A2: 2.500 · B1: 4.000 · B2: 6.000) |
| **Examen de nivel** (por habilidad) | Ver §6 |
| "Está muy fácil" | Si una habilidad saca ≥ 95% en 8 intentos seguidos, se ofrece el examen de nivel antes de tiempo, sin el requisito de XP |
| Olvido | Cada plan diario incluye ~10% de repaso de subniveles anteriores. Si fallan, se refuerzan; el nivel no baja |

**El mapa** avanza por mundos completados, no por niveles:

- **Nivel del mapa** = el nivel más alto que alcanzan **al menos 2 habilidades**. Ejemplo: R B2, L B1, S B1, W A2 → mapa B1. Ese nivel define qué temporada de mundos ve (ver [`06-curriculo-y-mundos.md`](06-curriculo-y-mundos.md) §2).
- Los mundos de la temporada siguiente se desbloquean cuando el nivel del mapa sube.
- Si termina todos los mundos de su temporada sin que suba el nivel del mapa, los mundos se pueden **rejugar** con ejercicios nuevos, y el plan diario sigue generando pasos de refuerzo.
- Los ejercicios de cada habilidad siempre van a su propio subnivel.

## 6. Examen de nivel

- **Por habilidad**: se presenta para una habilidad a la vez.
- ~8 minutos, 8–10 ítems de la habilidad: **60% del nivel actual** (validar que no se olvidó) + **40% del nivel siguiente**.
- **Aprueba** con ≥ 75% en la parte actual **y** ≥ 60% en la parte nueva → la habilidad pasa al .1 del nivel siguiente. Celebración, 200 gemas, insignia de nivel y nuevo mundo si aplica.
- **No aprueba:** se genera un **paquete de refuerzo** (3 pasos con lo que falló). Puede reintentar cuando complete el refuerzo **o** pasen 3 días, lo que ocurra primero.
- Antitrampa estricta, como en la prueba de nivel.
- Es candidato a beneficio de pago en el futuro (`level_exam`).
- **Fase 2** (ver [`../../specs/README.md`](../../specs/README.md)). En el MVP la habilidad se queda en .3 con el examen "Próximamente".
