# 10 — Notificaciones y retención

[← Directorio](README.md)

## 1. Canales

| Canal | Uso | Notas |
| --- | --- | --- |
| **Web Push** | Recordatorios, racha en riesgo, celebraciones | Estándar Web Push con claves VAPID. En iPhone/iPad solo funciona si la PWA está **instalada en la pantalla de inicio** (iOS 16.4+): la app lo explica y ayuda a instalarla |
| **Email** | Respaldo si no hay push, reenganche, reporte semanal, correos de cuenta | Proveedor: Resend. Todo correo no transaccional lleva enlace para darse de baja |
| Dentro de la app | Banner y contador en Home | Siempre |
| WhatsApp | Futuro (de pago) | [backlog de fase 2](../../specs/README.md#phase-2-backlog) |

Correos **transaccionales** (códigos, cambio de contraseña, avisos de seguridad) siempre se envían y no cuentan para los límites.

## 2. Tipos de notificación

| Clave | Cuándo | Canal | Ejemplo (tono neutro) |
| --- | --- | --- | --- |
| `daily_reminder` | A su `reminder_time`, si no cumplió la meta del día | Push (o email si no hay push) | "Tu plan de hoy está listo: 10 minutos y seguimos 💪" |
| `streak_at_risk` | 21:00 local, si la racha ≥ 3 y no ha practicado | Push | "Tu racha de 12 días 🔥 está en riesgo. Un paso y la salvas." |
| `streak_lost` | Día siguiente, a su hora, si perdió la racha y la puede reparar | Push + email | "Perdiste tu racha, pero puedes recuperarla en las próximas 48 h." |
| `comeback_d3` / `_d7` / `_d14` | 3, 7 y 14 días sin practicar | Email (+ push en d3) | Con su motivación: "Ese trabajo remoto no se consigue solo. ¿5 minutos hoy?" |
| `comeback_d30` | 30 días sin practicar | Email | "Te guardamos tu lugar. Tu camino sigue aquí cuando quieras." |
| `target_date_countdown` | 14, 7, 3 y 1 día antes de su fecha meta | Push | "Faltan 7 días para tu entrevista. Hoy practicamos preguntas de comportamiento." |
| `celebration` | Subnivel subido, mundo completado, hito de racha (si no estaba en la app) | Push | "¡Subiste a Writing A2.3! 🎉" |
| `weekly_report` | Lunes 08:00 local | Email | Resumen: XP, días practicados, habilidades, error que mejoró, frase de la semana |

## 3. Personalización de los mensajes

- Cada tipo tiene **plantillas base** por idioma (editables en el panel, con variantes A/B).
- La IA (`tone.chat`) puede reescribir la plantilla con el **perfil de comunicación** y los **motivadores** del usuario (ver [`07-personalizacion.md`](07-personalizacion.md) §6). Siempre dentro de un límite de caracteres y con reglas fijas: sin culpa, sin falsas urgencias, sin groserías.
- Los textos se generan **por lotes** en la tarea nocturna, para no llamar a la IA en el momento de enviar.
- Si la IA falla, se envía la plantilla base.

## 4. Límites (anti-spam)

| Regla | Valor inicial |
| --- | --- |
| Push por día | Máximo 1 (más 1 de celebración si aplica) |
| Emails no transaccionales por semana | Máximo 3 |
| Horas de silencio | 21:30–07:30 local (salvo que su `reminder_time` caiga ahí: se respeta su elección) |
| Si ya practicó hoy | No se envía ningún recordatorio ese día |
| Modo vacaciones | Nada salvo transaccionales |
| Después de `comeback_d30` | Solo el reporte mensual por email (F2); sin push |

El usuario controla cada tipo en Perfil → Notificaciones (push y email por separado) y puede cambiar su hora.

## 5. Aprendizaje de qué funciona

- Cada envío guarda en `notifications`: tipo, canal, variante de plantilla, texto, hora de envío, hora de apertura y si generó una sesión en las 2 horas siguientes.
- El panel muestra la tasa de apertura y de conversión por tipo, variante y hora (ver [`11-panel-admin.md`](11-panel-admin.md)).
- **Fase 2:** hora de envío inteligente (la hora en que el usuario suele practicar) y selección automática de la variante que mejor le funciona a cada usuario (bandido multi-brazo).

## 6. Medición de la conexión (tiempo en la app)

- **Sesión de la app** (`app_sessions`): empieza al abrir la app; termina tras 30 minutos sin actividad o al cerrar.
- **Heartbeat:** cada 30 s, si la pestaña está visible **y** hubo interacción en los últimos 60 s, se suman 30 s de **tiempo activo**. Así el tiempo con la pestaña abierta pero sin uso no cuenta.
- Se guarda por sesión: inicio, fin, segundos activos, dispositivo (desktop/móvil), si es PWA instalada y la pantalla de entrada (ej. desde una notificación).
- **Eventos de producto** (PostHog + tabla propia `analytics_events` para los críticos): `signup_completed`, `onboarding_completed`, `placement_started`, `placement_completed`, `stage_started`, `stage_completed`, `exercise_completed`, `review_completed`, `item_saved`, `concept_viewed`, `streak_lost`, `streak_repaired`, `notification_opened`, `pwa_installed`, `store_purchase`.
- Métricas que salen de aquí: [`11-panel-admin.md`](11-panel-admin.md) §3.

## 7. Ganchos de retención (resumen)

| Gancho | Dónde se define |
| --- | --- |
| Racha, protector, reparación, hitos | [`09-gamificacion.md`](09-gamificacion.md) §3 |
| Meta diaria y plan listo al entrar | [`07-personalizacion.md`](07-personalizacion.md) §2 |
| Misiones diarias | [`09-gamificacion.md`](09-gamificacion.md) §5 |
| Avatar y tienda | [`09-gamificacion.md`](09-gamificacion.md) §7 |
| Progreso visible (radar, subniveles, errores vencidos) | [`16-interfaz-y-copy.md`](16-interfaz-y-copy.md) |
| Mensajes con su motivación | §3 |
| Cuenta regresiva a su fecha meta | §2 |
| Reporte semanal con victorias reales ("usaste bien *I'm blocked by* 12 veces") | §2 |
