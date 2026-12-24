# 11 — Panel administrativo

[← Directorio](README.md) · Técnico: [`../frontend/admin.md`](../frontend/admin.md) (app `admin`)

App interna separada (`apps/admin`, en otro subdominio), solo para el equipo. Comparte la API y la base de datos con la app de usuarios, pero con rutas `/admin/*` protegidas por rol.

## 1. Acceso y roles

- Login con correo + contraseña + **TOTP obligatorio**. Sin Google por defecto.
- Las cuentas de administrador las crea un Super admin. No hay registro público.
- **Cada acción que cambia algo queda en `audit_log`**: quién, qué, cuándo, valor anterior y nuevo.

| Rol | Puede |
| --- | --- |
| `super_admin` | Todo, incluidos roles, configuración, proveedores de IA y planes |
| `content_editor` | CMS completo (§2.3) y revisión de respuestas de IA marcadas. No ve datos personales |
| `support` | Usuarios (§2.2): ver perfil y progreso, resetear 2FA, bloquear y desbloquear, exportar y borrar datos a pedido. Datos sensibles enmascarados; **escuchar un audio pide escribir un motivo** y queda registrado |
| `analyst` | Solo lectura del dashboard y de las métricas. Datos agregados, sin datos personales |

## 2. Módulos

### 2.1 Dashboard

Selector de periodo: 1, 7, **15**, 30 y 90 días, o rango.

| Bloque | Contenido |
| --- | --- |
| Usuarios | Registrados (total y nuevos), activos (DAU, WAU, activos en 15 días, MAU), DAU/MAU |
| Embudo de activación | Registro → onboarding completo → prueba de nivel → primer paso → volvió al día 2 → volvió al día 7 |
| Retención | Cohortes por semana de registro: % activo en D1, D7, D14, D30 |
| Niveles | Distribución de usuarios por subnivel en cada habilidad; habilidad más débil más común; tiempo promedio para subir de subnivel |
| Mapa | Usuarios por temporada, mundo y paso; **dónde se quedan** (pasos con más abandono: empezados y no terminados) |
| Ejercicios | Por tipo y plantilla: intentos, puntaje promedio, tiempo promedio, % abandono, 👍/👎 y motivos |
| Errores | Categorías de error más frecuentes en toda la base, por nivel y rol |
| Engagement | Tiempo activo promedio por usuario y día, sesiones por día, % que cumple la meta diaria, distribución de rachas, uso del modo vacaciones |
| Estudio | Conceptos más vistos, guardados por tipo, uso del repaso |
| Notificaciones | Enviadas, abiertas y conversión por tipo, variante y hora |
| IA | Costo por día, por capacidad, por proveedor y por usuario activo; latencia; tasa de error y de fallback |
| Gamificación | Gemas emitidas y gastadas, ítems más comprados, protectores usados |

### 2.2 Usuarios

- Búsqueda por correo, nombre o id; filtros por nivel, rol, país, fecha de registro y actividad.
- **Ficha del usuario:** perfil y respuestas del onboarding, subniveles e historial, mapa y progreso, planes diarios, intentos (con feedback; audio solo con motivo), banco de errores, guardados, racha y gemas, sesiones y dispositivos, notificaciones enviadas, alertas de integridad, consentimientos, memorias.
- **Acciones:** resetear 2FA, cerrar sesiones, bloquear o desbloquear, ajustar gemas (con motivo), exportar datos (JSON), borrar cuenta, ver como el usuario (solo lectura) `[por confirmar en S39]`.

### 2.3 Contenido (CMS)

| Contenido | Qué se edita |
| --- | --- |
| Temporadas y mundos | Orden, nombre, descripción, ilustración, pasos por mundo |
| Pasos | Objetivos can-do, tipos de ejercicio permitidos, orden |
| Guías | Nombre, rol, ilustración, personalidad, frases base por momento |
| Plantillas de ejercicio | Tipo, habilidades y reparto, tiempos, rúbrica, prompt (enlace a versión) |
| Escenarios por rol | Por mundo y rol |
| Objetivos can-do | Por nivel, subnivel, habilidad y mundo |
| Conceptos y glosario | Borradores generados por IA → revisar → aprobar y publicar; regenerar el audio TTS |
| Tips profesionales | Texto, mundo, roles, seniority |
| Categorías de error | Taxonomía |
| Onboarding | Preguntas, opciones, orden, tipo |
| Gamificación | Misiones, logros, ítems de tienda (precio, imagen, rareza) |
| Notificaciones | Plantillas por tipo, idioma y variante |
| Textos legales | Términos y política de privacidad con versiones (ver [`13-privacidad-y-datos.md`](13-privacidad-y-datos.md)) |

Todo contenido tiene estado `draft` → `published`, y versión. Lo publicado no se borra: se archiva.

### 2.4 IA

- **Rutas:** qué proveedor y modelo atiende cada capacidad, con su fallback; activar o desactivar.
- **Prompts:** versiones, comparación entre versiones, cuál está activa.
- **Costos y uso:** desde `ai_calls`.
- **Golden set:** casos de prueba por capacidad con la calificación humana esperada; correr la evaluación contra un proveedor y comparar (ver [`14-ia.md`](14-ia.md) §5).
- **Cola de revisión:** ejercicios y feedback marcados con 👎 o con validación fallida; el editor los revisa y puede retirar un ejercicio del pool.

### 2.5 Planes y beneficios

Catálogo de beneficios, planes y sus límites (ver [`12-monetizacion.md`](12-monetizacion.md)). En el MVP existe un único plan `free` con todo incluido.

### 2.6 Configuración

`app_settings` agrupados: progresión (umbrales de §5 de [`04-evaluacion-y-niveles.md`](04-evaluacion-y-niveles.md)), XP y gemas, rachas, notificaciones (límites y horas), integridad, tiempo de espera de la prueba de nivel, límites de uso de IA. Cada cambio queda auditado.

## 3. Definición de las métricas

| Métrica | Definición |
| --- | --- |
| Usuario activo | Completó **al menos 1 ejercicio o tarjeta de repaso** en el periodo (abrir la app no cuenta) |
| DAU / WAU / MAU | Activos en el día / 7 días / 30 días |
| Activos 15 días | Activos en los últimos 15 días |
| Retención Dn | % de una cohorte de registro activo exactamente en el día n (D1, D7, D14, D30) |
| Abandono de un paso | Pasos empezados y no terminados en 24 h ÷ pasos empezados |
| Tiempo activo | Suma del tiempo activo por heartbeat (ver [`10-notificaciones-y-retencion.md`](10-notificaciones-y-retencion.md) §6) |
| Cumplimiento de meta | Días con meta de XP cumplida ÷ días activos |
| Conversión de notificación | Envíos seguidos de una sesión en ≤ 2 h ÷ envíos |
| Costo de IA por usuario activo | Costo total de `ai_calls` del periodo ÷ usuarios activos del periodo |

## 4. Herramientas externas

| Herramienta | Para qué | Regla |
| --- | --- | --- |
| **PostHog** | Analítica de producto, embudos, grabación de sesiones | Enmascarar todos los campos de texto y los datos personales; sin grabación en pantallas de ejercicios de escritura ni en el perfil |
| **Sentry** | Errores y rendimiento (web, admin y API) | Sin datos personales en los eventos (scrubbing activado); el usuario se identifica solo por id |

El panel interno lee **nuestra base de datos** para las métricas de negocio. PostHog sirve para el comportamiento detallado.
