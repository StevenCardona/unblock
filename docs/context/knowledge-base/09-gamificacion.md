# 09 — Gamificación

[← Directorio](README.md)

Principio: **premiar, no castigar.** No hay vidas ni corazones. Equivocarse no cuesta nada; acertar, ser constante y mejorar da recompensas. Todos los valores son configurables en `app_settings`.

## 1. Monedas del juego

| Moneda | Cómo se obtiene | Para qué sirve | Valor real |
| --- | --- | --- | --- |
| **XP** | Haciendo ejercicios, pasos, repasos y misiones | Meta diaria, requisito de los exámenes de nivel, total en el perfil, ligas (futuro) | Ninguno. No se gasta |
| **Gemas** 💎 | Logros, hitos, mundos, misiones | Tienda: protectores de racha, reparar racha, ítems del avatar | Ninguno. **No se compran con dinero en el MVP** |
| Créditos (futuro) | Se compran con dinero | Beneficios de pago | Sí. Ver [`12-monetizacion.md`](12-monetizacion.md) |

**Gemas y créditos nunca se mezclan** (D-21): son tablas, saldos y reglas distintas.

## 2. XP

| Acción | XP |
| --- | --- |
| Ejercicio completado | 10 |
| Bonus por puntaje ≥ 85 / ≥ 95 | +5 / +10 |
| Reintento de un ejercicio | 5 |
| Paso aprobado (bonus) | +20 |
| Primeras 3 estrellas en un paso | +10 |
| Reto final aprobado | +100 |
| Tarjeta de repaso | 3 |
| Sesión de repaso completada (≥ 5 tarjetas) | +10 |
| Quiz de concepto (primera vez del día por concepto) | 10 |
| Misión diaria | 10–20 |
| Prueba de nivel completada | 50 |
| Examen de nivel aprobado (F2) | 150 |

**Meta diaria de XP** según los minutos del onboarding: 5 min → 25 XP · 10 → 50 · 20 → 100 · 30 → 150. Cumplirla da +5 gemas.

## 3. Racha 🔥

- **Un día cuenta** si el usuario completa al menos **un paso** o **una sesión de repaso** (≥ 5 tarjetas) en su día local (zona horaria del perfil).
- **Protector de racha:** se compra con gemas (100) y se usa solo si un día no se practica. Máximo 2 guardados.
- **Reparar racha:** dentro de las **48 h** después de perderla, por 200 gemas. Solo una vez cada 30 días.
- **Modo vacaciones:** pausa la racha hasta 14 días por año calendario. Se activa en el perfil, desde el día siguiente. Durante la pausa no se envían recordatorios.
- **Hitos:**

| Días | Gemas | Insignia |
| --- | --- | --- |
| 3 | 20 | — |
| 7 | 50 | 🔥 Una semana |
| 30 | 200 | 🔥 Un mes |
| 100 | 500 | 🔥 Cien días |
| 365 | 2.000 | 🔥 Un año |

- Se guarda la racha actual, la más larga y cada evento (ganada, protegida, perdida, reparada, pausada) en `streak_events`.

## 4. Gemas: cómo se ganan

| Acción | Gemas |
| --- | --- |
| Saldo inicial (al terminar el onboarding) | 200 |
| Prueba de nivel completada | 100 |
| Paso aprobado | 5 |
| Primeras 3 estrellas en un paso | +5 |
| Mundo completado | 50 |
| Subir de subnivel | 30 |
| Examen de nivel aprobado (F2) | 200 |
| Meta diaria cumplida | 5 |
| Cada misión diaria | 10 |
| Las 3 misiones del día | +20 (en F2: un cofre) |
| Hitos de racha | Ver §3 |
| Logros | Ver §6 |

Todo movimiento queda en `gem_transactions` (positivo o negativo, motivo, referencia). El saldo se calcula con esa tabla y se guarda en caché en `gem_wallets`.

## 5. Misiones diarias

- **3 misiones por día**, elegidas del catálogo (`quests`) según el nivel y lo que necesita. Se renuevan a la medianoche local.
- Ejemplos: "Completa 2 pasos" · "Gana 50 XP" · "Haz un ejercicio hablado con ≥ 80" · "Repasa 10 tarjetas" · "Estudia 1 concepto" · "Guarda 3 frases" · "Cumple tu meta antes del mediodía" · "Practica tu habilidad más débil 3 veces".
- **Fase 2:** reto mensual (ej. "Completa 20 pasos en enero") con insignia exclusiva.

## 6. Logros (insignias)

Catálogo inicial (`achievements`), cada uno con gemas:

| Logro | Condición | Gemas |
| --- | --- | --- |
| Primer paso | Completar el primer paso | 20 |
| Ya sé dónde estoy | Completar la prueba de nivel | — (ya da 100) |
| Mundo conquistado | Completar el primer mundo | 50 |
| Una semana / Un mes / Cien días | Rachas de 7 / 30 / 100 | Ver §3 |
| Oído fino | 10 dictados con ≥ 95 | 50 |
| Sin miedo a hablar | 50 ejercicios hablados | 100 |
| Error vencido | Primera categoría de error en `mastered` | 50 |
| Subiendo | Primer subnivel subido | 30 |
| Coleccionista | 25 guardados | 20 |
| Estudioso | 10 conceptos con quiz aprobado | 30 |

## 7. Tienda y avatar

- **MVP:** ítems del avatar (ropa, accesorios, peinados especiales, fondos de perfil; 50–500 gemas), protector de racha (100) y reparar racha (200).
- **Fase 2:** temas del mapa, marcos de perfil, ítems de temporada y ediciones limitadas.
- Inventario en `user_inventory`. Lo comprado se equipa desde el editor del avatar.

## 8. Tutorial guiado (primeras gemas)

Al terminar el onboarding el usuario tiene **200 gemas**. Un tutorial corto, que se puede saltar, le enseña la economía:

1. "¡Tienes 200 💎! Así se ganan…" (tarjeta explicativa).
2. Comprar un ítem para el avatar (tutorial: una gorra o camiseta de 50 💎) → equiparlo.
3. Comprar un protector de racha (100 💎) → "Esto salva tu racha si un día no puedes practicar".
4. Queda con 50 💎 y el llamado a la prueba de nivel ("+100 💎 al completarla").

El tutorial se puede hacer **antes** de la prueba de nivel (es parte del modo exploración).

## 9. Celebraciones

Animaciones cortas y que se pueden saltar para: paso aprobado, 3 estrellas, mundo completado, subnivel subido, nuevo nivel, hitos de racha, logros y meta diaria. **Ninguna celebración bloquea más de 3 segundos.** Se pueden desactivar en el perfil ("Animaciones reducidas", que también respeta `prefers-reduced-motion`).

## 10. Futuro (mapeado)

Ligas semanales por XP, amigos, misiones en pareja, compartir logros (LinkedIn), cofres con recompensa variable, retos de compromiso con premio. Ver [backlog de fase 2](../../specs/README.md#phase-2-backlog).
