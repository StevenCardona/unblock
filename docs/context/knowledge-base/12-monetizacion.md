# 12 — Monetización (preparada, no implementada)

[← Directorio](README.md)

## 1. Estado

- **En el MVP no se cobra.** Existe un solo plan, `free`, que incluye todo.
- **Sí se construye desde el día 1 el mecanismo de beneficios** (D-20): cada función que algún día podría ser de pago pasa por un verificador. Cuando se decida cobrar, definir planes será **configuración, no refactorización**.
- Planes y precios: **pendiente (P-5)**.

## 2. Modelos de cobro que debe soportar

| Modelo | Ejemplo |
| --- | --- |
| Suscripción mensual o anual | Plan Pro: más minutos de voz al día, examen de nivel, práctica a pedido |
| Varios niveles de plan | Free / Pro / Pro+ con distintos límites |
| Créditos (compra única) | Paquete de 100 créditos para conversaciones de voz o exámenes extra |
| Productos de pago único | "Simulacro de entrevista completo", "Examen de nivel extra" |
| Prueba gratis | 7 días de Pro al registrarse |

## 3. Conceptos

| Concepto | Qué es |
| --- | --- |
| **Beneficio** (`features`) | Una capacidad con clave estable. Tipo `boolean` (sí o no) o `quota` (límite por periodo) |
| **Plan** (`plans`) | Conjunto de beneficios con sus límites (`plan_features`: beneficio, límite, periodo `day`/`month`/`lifetime`) |
| **Suscripción** (`subscriptions`) | Usuario + plan + estado (`trialing`, `active`, `past_due`, `canceled`) + proveedor de pago + fin del periodo |
| **Créditos** (`credit_ledger`) | Movimientos de créditos comprados y gastados (nunca gemas, D-21) |
| **Uso** (`usage_counters`) | Cuánto ha usado de cada beneficio en el periodo actual |
| **Producto** (`products`) + compra (`purchases`) | Pagos únicos |

## 4. Catálogo inicial de beneficios (todos incluidos en `free` en el MVP)

| Clave | Tipo | Qué controla | Límite free (MVP) |
| --- | --- | --- | --- |
| `daily_stages` | quota/día | Pasos del camino por día | Ilimitado |
| `speaking_minutes` | quota/día | Minutos de respuestas habladas calificadas | Ilimitado (protegido por el límite técnico de IA) |
| `placement_retake` | quota/mes | Repeticiones de la prueba de nivel | Ilimitado |
| `level_exam` | boolean (F2) | Presentar exámenes de nivel | Sí |
| `practice_on_demand` | quota/día (F2) | Sesiones de práctica a pedido | — |
| `roleplay_voice` | quota/día (F2) | Conversaciones de voz | — |
| `ai_avatar` | quota/lifetime (F2) | Avatares desde foto | — |
| `advanced_stats` | boolean | Estadísticas detalladas en el perfil | Sí |
| `streak_freezes_max` | quota | Protectores de racha guardados | 2 |

Los **límites técnicos** de abuso (ver [`14-ia.md`](14-ia.md) §6) existen siempre, aparte de los planes.

## 5. Cómo se usa en el código

```ts
await entitlements.assert(userId, 'level_exam')              // lanza 403 `entitlement.required` si no lo tiene
const allowed = await entitlements.check(userId, 'speaking_minutes', 2)
await entitlements.consume(userId, 'speaking_minutes', 2)    // registra el uso del periodo
```

- Un solo módulo (`entitlements`) resuelve: suscripción activa → plan → límite del beneficio → uso actual → créditos disponibles.
- El frontend recibe `GET /api/me/entitlements` y muestra "Pro" o candados según eso; **la decisión siempre es del backend**.
- La respuesta de error (`entitlement.required`, `entitlement.quota_exceeded`) trae el beneficio y cuándo se renueva, para mostrar un mensaje claro.

## 6. Proveedor de pago (futuro)

- Mismo patrón de adaptadores que la IA: un `PaymentProvider` con implementaciones intercambiables.
- Candidatos: Stripe, Paddle o Lemon Squeezy (merchant of record: manejan impuestos internacionales), Wompi o Mercado Pago (pagos locales en Colombia y Latam). Se decide cuando se defina el cobro.
- Los webhooks del proveedor actualizan `subscriptions` y `purchases`. Nunca se confía en el frontend para activar un plan.
- La app no guarda datos de tarjetas: el proveedor los maneja.
