# 16 — Interfaz y textos

[← Directorio](README.md) · Visual: [`../../design/DESIGN.md`](../../design/DESIGN.md)

## 1. Dispositivos

- **Uso principal en computador**: ahí se hacen las sesiones largas. El diseño parte del escritorio, pero **se ve perfecto en todas las resoluciones** (desde 360 px de ancho hasta pantallas grandes).
- **Celular: la sesión rápida.** Desde una notificación se entra directo al plan del día, se hace un paso o un repaso y se sale. En móvil la navegación va abajo y los botones principales quedan al alcance del pulgar.
- **PWA instalable** en computador (Chrome, Edge) y celular (Android; iPhone desde "Añadir a pantalla de inicio"). La app sugiere instalarla tras la segunda sesión, con instrucciones específicas para iPhone.
- Sin modo offline en el MVP: muestra una pantalla amable de "Sin conexión". La PWA solo cachea los recursos estáticos.

## 2. Idiomas de la interfaz

- **Español** (por defecto) e **inglés**, elegibles en Perfil → Idioma. El primer valor sale del idioma del navegador.
- Todos los textos visibles viven en `messages/es.json` y `messages/en.json` (next-intl). Nunca se escriben en el código.
- Textos **cortos y sencillos** en ambos idiomas: frases de menos de 15 palabras, sin jerga.
- Los **ejercicios siempre son en inglés**. Las instrucciones, el feedback y la guía van en el idioma de la interfaz. Con la interfaz en español, el feedback incluye inglés según `english_ratio` ([`07-personalizacion.md`](07-personalizacion.md) §6).

## 3. Navegación

| Escritorio | Móvil |
| --- | --- |
| Barra superior, sin barra lateral. Izquierda: logo + Mapa · Estudio. Derecha: racha 🔥, gemas 💎, meta del día y menú de usuario (Perfil, Logros, Tu personaje, Tienda, Ajustes, Cerrar sesión) | Barra superior: logo, racha, gemas y menú de usuario; barra inferior: Mapa · Estudio |

Rutas en inglés (`/map`, `/study`, `/profile`…); etiquetas en el idioma de la interfaz.

## 4. Pantallas

| # | Pantalla | Ruta | Contenido principal |
| --- | --- | --- | --- |
| 1 | Bienvenida | `/` | Propuesta de valor, **"Continuar con Google"** (principal), "Crear cuenta con correo", "Ya tengo cuenta" |
| 2 | Registro | `/sign-up` | Google arriba y grande; separador "o con tu correo"; formulario; casillas legales y de edad |
| 3 | Verificar correo | `/verify` | Código de 6 dígitos, reenviar |
| 4 | Ingreso | `/sign-in` | Google arriba; correo + contraseña |
| 5 | Segundo factor | `/sign-in/verify` | Código del correo o TOTP; usar código de recuperación |
| 6 | Recuperar contraseña | `/forgot-password` | Correo → código → nueva contraseña |
| 7 | Onboarding | `/onboarding` | Wizard de tarjetas ([`03-onboarding.md`](03-onboarding.md)) |
| 8 | Editor de avatar | `/avatar` | Constructor, inventario, tienda de ítems |
| 9 | Home / Mapa | `/map` | Mapa 2D de la temporada con mundos y camino de pasos; avatar en el paso actual; tarjeta **"Plan de hoy"**; misiones del día. En modo exploración: candados + llamado a la prueba de nivel |
| 10 | Mundo | `/map/worlds/[worldKey]` | Guía, pasos con estrellas, reto final, conceptos del mundo |
| 11 | Paso (reproductor) | `/play/stage/[id]` | Pantalla de foco (sin navegación): contexto → input → ejercicios → feedback → resultados |
| 12 | Prueba de nivel | `/placement` | Intro → preparación de audio y micrófono → secciones → resultados (radar) |
| 13 | Examen de nivel (F2) | `/exam/[skill]` | Igual a la prueba, por habilidad |
| 14 | Repaso | `/play/review` | Sesión de tarjetas |
| 15 | Estudio | `/study` (Para ti) · `/study/concepts` · `/study/notes` · `/study/glossary` · `/study/saved` · `/study/mistakes` · `/study/review` | Una sub-ruta por sección ([`08-estudio.md`](08-estudio.md)) |
| 16 | Ficha de concepto | `/study/concepts/[slug]` | Explicación, ejemplos, errores típicos, "Tu caso", quiz, practicar |
| 17 | Perfil | `/profile` | Avatar, rango, radar de habilidades con subniveles, XP total, racha, logros, estadísticas |
| 18 | Ajustes | `/profile/settings` | Datos, metas y minutos, hora del recordatorio, idioma, notificaciones, seguridad (contraseña, 2FA, sesiones), privacidad (memorias, consentimientos, exportar, borrar), modo vacaciones, animaciones reducidas |
| 19 | Tienda | `/store` | Ítems del avatar, protectores, reparar racha |
| 20 | Logros | `/profile/achievements` | Insignias ganadas y por ganar |
| 21 | Estados globales | — | Sin conexión, error, mantenimiento, "Página no encontrada", cuenta bloqueada |

Cada pantalla define sus estados: **cargando, vacío, error, éxito, móvil y escritorio**. Se dibujan en S07 antes de programar.

## 5. Reproductor de ejercicios (reglas)

- **Pantalla de foco:** sin barra de navegación ni distracciones; arriba una barra de progreso del paso y una "X" para salir (con confirmación: "Si sales, el paso se guarda hasta aquí").
- Temporizador visible cuando el ejercicio tiene tiempo; aviso a los 10 segundos del final.
- Atajos de teclado en escritorio: Enter para continuar, Espacio para reproducir audio, números para elegir opciones.
- Grabación: botón grande, onda de audio en vivo, cuenta regresiva de preparación, "Volver a grabar" (una vez, solo en práctica).
- El progreso del paso se guarda ejercicio a ejercicio: si se cierra, se retoma.

## 6. Accesibilidad

- Contraste WCAG AA, foco visible, navegación por teclado completa, textos alternativos, `prefers-reduced-motion`.
- Los audios de los ejercicios de escucha no tienen transcripción visible hasta después de responder (es lo que se evalúa); en el resto de la app todo audio tiene texto.
- Los colores nunca son el único indicador: los puntajes y estados llevan palabra o ícono.

## 7. Tono de los textos

Ver [`01-producto-y-usuarios.md`](01-producto-y-usuarios.md) §6. Ejemplos de referencia:

| Situación | ✅ Así | ❌ Así no |
| --- | --- | --- |
| Paso no aprobado | "Casi. Repasemos esto y lo vuelves a intentar." | "Fallaste el paso." |
| Racha perdida | "Se cortó tu racha, pero puedes recuperarla hoy." | "Perdiste tu racha de 30 días 😢" |
| Error de la IA | "No pudimos calificar esta respuesta. No afecta tu progreso." | "Error 500" |
| Llamado a la prueba | "Haz tu prueba de nivel y armamos tu camino." | "Debe completar la evaluación diagnóstica." |
| Subnivel subido | "¡Subiste a Writing A2.3! 🎉" | "Nivel actualizado." |

## 8. SEO

- **El SEO se construye pantalla por pantalla.** Cada spec que crea o cambia una pantalla deja su SEO listo y actualiza el registro ([`../frontend/seo-registry.md`](../frontend/seo-registry.md)). Lineamientos técnicos: [`../frontend/seo.md`](../frontend/seo.md).
- **Todas las pantallas tienen título y reglas para buscadores.** Las públicas se indexan; las privadas (mapa, estudio, perfil, ejercicios) llevan título claro pero **no se indexan**: son datos personales.
- **Páginas públicas en dos idiomas con su propia URL:** español en `/` (sin prefijo) y en inglés en `/en/...`. La app privada no lleva el idioma en la URL: sale del perfil.
- **Páginas públicas del MVP:** bienvenida (`/`) y documentos legales (términos y privacidad). Los legales viven en `/terms` y `/privacy` (en inglés, `/en/terms` y `/en/privacy`).
- **Congruencia:** el título, el encabezado principal, la descripción y el contenido de cada página dicen lo mismo; todas las páginas siguen el mismo patrón de título con la marca.
- **Rápidas:** las páginas públicas cumplen los umbrales de Core Web Vitals (ver lineamientos).
- Ideas para después (glosario y conceptos públicos, páginas por rol): en el registro, como candidatas; necesitan OK.
