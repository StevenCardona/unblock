# Unblock — Base de conocimiento (directorio)

Fuente única de verdad del producto. Todo lo que la app hace, para quién, con qué reglas y con qué números está en esta carpeta. **No inventar reglas, pantallas, números ni integraciones fuera de estos documentos.** Si falta un dato: marcarlo `[por confirmar]` y preguntar.

> **Unblock** es el nombre del producto, decidido el 2026-12-25 (ver [`17-marca.md`](17-marca.md)). Falta verificar su disponibilidad antes del lanzamiento.

Estado: definición de producto cerrada para el MVP (2026-12-21). Sin código todavía.

---

## 1. Qué es, en 30 segundos

Una **app web instalable (PWA) con estética de videojuego** donde profesionales de tecnología hispanohablantes aprenden **el inglés de su trabajo**: dailies, Slack, correos, tickets, reuniones con clientes, entrevistas.

1. El usuario se registra (Google primero), hace un **onboarding** corto y una **prueba de nivel**.
2. La app mide **cada habilidad por separado** (listening, speaking, reading, writing) y le asigna un subnivel MCER a cada una.
3. Se genera un **camino personalizado** por **mundos 2D** con una **guía** por mundo. Cada mundo tiene **pasos** con ejercicios generados por IA al nivel de cada habilidad y en escenarios de su rol.
4. Cada error alimenta su **banco de errores**, que decide qué repasar. La sección **Estudio** guarda la teoría, los apuntes de cada paso, el glosario y los favoritos.
5. **Puntos, gemas, rachas, misiones y recordatorios** lo mantienen constante. Sube de subnivel automáticamente y cambia de nivel MCER con un **examen**.
6. **La app es el coach**: guía, adapta su tono a cómo escribe el usuario y recuerda su historial.

## 2. Mapa de documentos

| # | Documento | Qué responde |
| --- | --- | --- |
| 01 | [`01-producto-y-usuarios.md`](01-producto-y-usuarios.md) | Visión, público, propuesta de valor, principios, tono, qué no es |
| 02 | [`02-cuenta-y-acceso.md`](02-cuenta-y-acceso.md) | Registro (Google primero), login con doble factor, recuperación, sesiones, edad mínima |
| 03 | [`03-onboarding.md`](03-onboarding.md) | Las preguntas exactas, tipos de respuesta, qué se guarda y para qué |
| 04 | [`04-evaluacion-y-niveles.md`](04-evaluacion-y-niveles.md) | Habilidades, subniveles, prueba de nivel, dominio, subida de subnivel y examen de nivel |
| 05 | [`05-ejercicios.md`](05-ejercicios.md) | Catálogo de tipos de ejercicio: entrada, tiempos, calificación, antitrampa |
| 06 | [`06-curriculo-y-mundos.md`](06-curriculo-y-mundos.md) | Mundos, guías, anatomía de un paso, escenarios por rol, tips profesionales |
| 07 | [`07-personalizacion.md`](07-personalizacion.md) | Motor del plan diario, banco de errores, repaso espaciado, perfil de comunicación, memoria |
| 08 | [`08-estudio.md`](08-estudio.md) | Conceptos, apuntes por paso, glosario con audio, guardados, mis errores, repaso |
| 09 | [`09-gamificacion.md`](09-gamificacion.md) | XP, gemas, rachas, cofres, misiones, logros, tienda, tutorial inicial (con números) |
| 10 | [`10-notificaciones-y-retencion.md`](10-notificaciones-y-retencion.md) | Recordatorios, escalera de reenganche, límites, medición del tiempo en la app |
| 11 | [`11-panel-admin.md`](11-panel-admin.md) | Roles, módulos del panel interno, definición de cada métrica |
| 12 | [`12-monetizacion.md`](12-monetizacion.md) | Cómo queda preparado el cobro (beneficios por plan, créditos) sin implementarlo |
| 13 | [`13-privacidad-y-datos.md`](13-privacidad-y-datos.md) | Ley 1581, consentimientos, retención de audio, derechos del usuario |
| 14 | [`14-ia.md`](14-ia.md) | Capacidades de IA, proveedores (gratis → pago), rúbricas, golden set, límites |
| 15 | [`15-pedagogia.md`](15-pedagogia.md) | La base de cómo se enseña y por qué |
| 16 | [`16-interfaz-y-copy.md`](16-interfaz-y-copy.md) | Pantallas, navegación, idiomas (es/en), responsive, tono de los textos |
| 17 | [`17-marca.md`](17-marca.md) | Nombre, logo, criterios y lo que falta definir |
| — | [`glosario.md`](glosario.md) | Un concepto, un nombre: términos del producto (español ↔ código) |

Documentos técnicos (en inglés, fuera de esta carpeta):

| Documento | Qué tiene |
| --- | --- |
| [`../architecture.md`](../architecture.md) | Vista general: monorepo, apps, procesos y dónde está cada detalle |
| [`../engineering/`](../engineering/README.md) | Cómo se escribe el código: código limpio, nombres, TypeScript estricto, calidad, dependencias, pruebas, documentación |
| [`../backend/`](../backend/README.md) | API Express en capas, módulos, acceso a la API, datos, auth, tareas en segundo plano |
| [`../frontend/`](../frontend/README.md) | Web PWA y panel: rutas, renderizado, datos, SEO, acceso a funciones, i18n, PWA, reproductor |
| [`../ai/`](../ai/README.md) | AI Gateway, prompts, voz (escuchar, hablar, pronunciación), tipos de ejercicio, calificación, golden set |
| [`../delivery/`](../delivery/version-control.md) | Git, pull requests, CI, entornos, despliegue y notas de versión |
| [`../project/`](../project/README.md) | Gestión del proyecto: hoja de ruta, preparación SaaS, operación, diagramas |
| [`../tooling.md`](../tooling.md) | Skills, servidores MCP y plugins por proyecto |
| [`../data-model.md`](../data-model.md) | Todas las tablas con sus columnas clave |
| [`../security.md`](../security.md) | Mapa OWASP Top 10 + OWASP LLM Top 10, límites, secretos |
| [`../decisions.md`](../decisions.md) | Cada decisión con su porqué (D-xx) |
| [`../../specs/README.md`](../../specs/README.md) | Qué se construye (S01–S47), en qué orden, y el backlog de fase 2 |
| [`../../design/DESIGN.md`](../../design/DESIGN.md) | Sistema visual y wireframes (aprobados el 2026-12-25) |

## 3. Decisiones de producto clave (resumen)

| Tema | Decisión |
| --- | --- |
| Plataforma | Web responsive instalable como PWA. **Uso principal en computador**, celular para sesiones rápidas |
| Stack | Solo JavaScript/TypeScript. Next.js (web y admin) + API Node.js con Express + Neon (Postgres) |
| Acceso | **Google es el canal principal** (botón más visible). Correo + contraseña con **código obligatorio en cada login**. App autenticadora (TOTP) opcional |
| Edad | Solo mayores de 18 en el MVP |
| Onboarding | Después del registro, una sola vez, ~3 min |
| Prueba de nivel | Obligatoria para jugar, pero la app se puede **explorar antes**. ~10–12 min, adaptativa, repetible |
| Niveles | **Uno por habilidad**, independientes, en subniveles MCER (A1.1 … C1.3) |
| Coach | Es la app, no un personaje. Cada mundo tiene una **guía** (personaje 2D, solo texto) |
| Voz | Solo en ejercicios y en el 🔊 del glosario. El resto es texto |
| Vidas | No hay. Solo se ganan puntos |
| Idioma de interfaz | Español o inglés, se elige en el perfil |
| Contenido técnico | Solo como escenario + tips de habilidades blandas, siempre más sencillo que su seniority |
| IA | Una por capacidad, intercambiable, gratis al inicio y de pago después |
| Cobro | No en el MVP, pero todo beneficio pasa por un verificador de planes desde el día 1 |
| Social | Mapeado para después |
| Seguridad | Prioridad desde el día 1 |

## 4. Pendientes de confirmar

| # | Tema | Dónde |
| --- | --- | --- |
| P-1 | Nombre: se construye como Unblock, provisional hasta resolver su disponibilidad (dominio, redes, marca). Se decide antes de comprar un dominio o publicar (D-77) | [`17-marca.md`](17-marca.md) §6 |
| P-2 | ~~Nombres, ilustración y personalidad de las 10 guías~~ (aprobadas el 2026-12-31) | [`06-curriculo-y-mundos.md`](06-curriculo-y-mundos.md) §3 |
| P-3 | Flujo para menores con consentimiento de los padres (fuera del MVP) | [`02-cuenta-y-acceso.md`](02-cuenta-y-acceso.md) §7 |
| P-4 | Proveedores de IA definitivos por capacidad, tras los spikes S04 y S05 | [`14-ia.md`](14-ia.md) |
| P-5 | Planes y precios | [`12-monetizacion.md`](12-monetizacion.md) |

Todos los números de este documento (puntajes, XP, gemas, tiempos) son **valores iniciales configurables** desde el panel (`app_settings`). Cambiarlos no exige código.
