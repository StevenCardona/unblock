# 13 — Privacidad y datos

[← Directorio](README.md) · Técnico: [`../security.md`](../security.md)

La app maneja datos personales y **datos sensibles**: voz, y foto en fase 2. Marco: **Ley 1581 de 2012** (Colombia, habeas data) y su Decreto 1377 de 2013. Para usuarios de otros países se aplica el mismo estándar. Los textos legales finales requieren **revisión de un abogado antes del lanzamiento** `[por confirmar]`.

## 1. Qué datos se guardan y para qué

| Dato | Para qué | Sensible |
| --- | --- | --- |
| Correo, nombre, foto de Google | Cuenta y comunicación | No |
| Fecha de nacimiento, país | Edad mínima, zona horaria, métricas | No |
| Respuestas del onboarding | Personalizar el camino | No |
| Textos escritos en ejercicios | Calificar, banco de errores, historial | No (pueden contener datos personales que el usuario escriba) |
| **Grabaciones de voz** | Calificar el speaking y la pronunciación | **Sí** |
| Transcripciones | Historial, análisis, mejorar la calificación | No |
| **Foto para el avatar (F2)** | Generar el personaje | **Sí**; se borra apenas se genera |
| Memorias y perfil de comunicación | Adaptar el tono y el contenido | No |
| Uso (sesiones, eventos, dispositivo) | Métricas, retención, mejorar el producto | No |

## 2. Consentimientos

Se registran en `consents` (tipo, versión del texto, aceptado o no, fecha, IP, user agent):

| Consentimiento | Obligatorio | Cuándo |
| --- | --- | --- |
| Términos y condiciones | Sí | Registro |
| Política de tratamiento de datos | Sí | Registro |
| Declaración de mayoría de edad | Sí | Registro |
| Tratamiento de la voz para calificar | Sí, para usar ejercicios hablados | Antes del primer ejercicio hablado (en la prueba de nivel), con explicación clara |
| **Uso de mis textos y audios para mejorar los modelos** | **No (opt-in)**, casilla separada, desmarcada por defecto | Perfil o una tarjeta tras la primera semana. Se puede retirar cuando quiera (D-18) |
| Correos de marketing y reportes | No | Onboarding (pregunta de notificaciones) y perfil |
| Foto para el avatar (F2) | Sí, para esa función | Al usarla |

Si cambia la versión de un texto obligatorio, se pide aceptar de nuevo al entrar.

## 3. Retención

| Dato | Cuánto se guarda |
| --- | --- |
| Transcripciones, puntajes, feedback, errores, apuntes, guardados | Mientras exista la cuenta (son el historial) |
| Audio de práctica (pasos, repaso) | **90 días**; luego se borra el archivo (queda la transcripción) |
| Audio de la prueba de nivel y los exámenes | Mientras exista la cuenta |
| Audio de usuarios con opt-in de mejora de modelos | Mientras exista la cuenta y el consentimiento siga vigente |
| Foto original del avatar (F2) | Se borra al generar el avatar (máximo 24 h) |
| Logs técnicos | 30 días, sin datos personales |
| `audit_log` | 2 años |
| Cuentas borradas | Datos personales borrados al terminar el periodo de gracia; datos de aprendizaje anonimizados |

**Peso de referencia:**

| Formato | 1 minuto |
| --- | --- |
| WAV sin comprimir | ~1,9 MB |
| Opus/WebM 24 kbps (lo que se graba) | ~180 KB |
| Transcripción | ~1 KB |

Ejemplo: 5 minutos de voz al día por usuario son unos 27 MB al mes. Por eso se conserva la transcripción para siempre y el audio de práctica solo 90 días.

## 4. Datos sensibles

- **Voz:** se guarda en un bucket privado y cifrado. Solo se accede con URLs firmadas de pocos minutos: el propio usuario, o soporte con un motivo registrado. Se envía al proveedor de IA de voz solo para transcribir y calificar.
- **Foto (F2):** se envía al proveedor de imagen solo para generar el avatar y se borra. No se usa para reconocimiento facial ni para nada más.
- **Proveedores de IA:** solo se usan proveedores cuyas condiciones de API **no entrenen con los datos enviados**, o con esa opción desactivada `[verificar por proveedor en S04 y S05]`. En los planes gratuitos algunos proveedores sí pueden usar los datos: se documenta en `14-ia.md` y se informa en la política de privacidad.
- Nunca se envía a la IA el correo, el nombre completo ni la fecha de nacimiento. Solo el nombre para mostrar, cuando hace falta para el tono.

## 5. Derechos del usuario (en el perfil)

| Derecho | Cómo |
| --- | --- |
| Ver sus datos | Perfil → Mis datos |
| Ver y borrar lo que la app recuerda | Perfil → "Lo que la app sabe de mí" (memorias), borrar una o todas |
| Exportar | Perfil → "Descargar mis datos" → JSON + audios disponibles, por correo en ≤ 48 h |
| Corregir | Editar el perfil y las respuestas marcadas ✏️ del onboarding |
| Retirar consentimientos opcionales | Perfil → Privacidad |
| Borrar la cuenta | Perfil → Borrar mi cuenta (14 días de gracia; ver [`02-cuenta-y-acceso.md`](02-cuenta-y-acceso.md) §9) |

Las solicitudes quedan en `data_requests` con estado y fecha de atención. El plazo legal de respuesta en Colombia es de 15 días hábiles para reclamos y 10 para consultas `[por confirmar con abogado]`.

## 6. Menores de edad

MVP solo para mayores de 18 (ver [`02-cuenta-y-acceso.md`](02-cuenta-y-acceso.md) §7). El flujo con consentimiento de padres o tutores queda en el futuro y requiere revisión legal (P-3).
