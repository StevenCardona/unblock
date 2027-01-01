# 02 — Cuenta y acceso

[← Directorio](README.md) · Técnico: [`../security.md`](../security.md)

Librería: **Better Auth** (TypeScript, open source; los usuarios viven en nuestra base de datos). Plugins: Google (social provider), email OTP, two-factor (TOTP + códigos de recuperación) y admin (roles).

## 1. Canales de registro e ingreso

| Canal | Prioridad visual | Segundo factor |
| --- | --- | --- |
| **Continuar con Google** | **Principal**: botón grande, primero, arriba | No se pide código extra: Google ya protege la cuenta con su propio 2FA. Si el usuario activó la app autenticadora, se le pide siempre |
| Correo + contraseña | Secundario: debajo de un separador "o con tu correo" | **Obligatorio en cada login**: código al correo, o código de la app autenticadora si la configuró |

No hay SMS en el MVP: cuesta dinero en cualquier proveedor. La app autenticadora cubre el caso "no tengo el correo a la mano".

## 2. Registro

### 2.1 Con Google

1. Clic en "Continuar con Google" → pantalla de Google → vuelve a la app.
2. Si el correo no existe: se crea el usuario con nombre, correo (ya verificado por Google) y foto de Google (solo como referencia, no se usa para el avatar).
3. Se muestran los **términos y la política de privacidad** con casillas obligatorias (ver [`13-privacidad-y-datos.md`](13-privacidad-y-datos.md) §2) y la declaración "Soy mayor de 18 años".
4. Va al onboarding.

### 2.2 Con correo y contraseña

1. Formulario: correo, contraseña y confirmación, casillas de términos y "Soy mayor de 18 años".
2. Contraseña: mínimo 10 caracteres. Se rechazan las contraseñas filtradas conocidas (consulta a Have I Been Pwned con 5 caracteres de la huella de la contraseña, nunca la contraseña). Indicador de fortaleza.
3. Se envía un **código de 6 dígitos** al correo (vence en 10 minutos, máximo 5 intentos; se puede reenviar después de 60 s).
   Si el correo ya tiene una cuenta, la pantalla es la misma y el dueño recibe un correo: "Ya tienes una cuenta".
4. Código correcto → correo verificado → se ofrece (no se obliga) configurar la app autenticadora → onboarding.

### 2.3 Vinculación de cuentas

Si alguien se registró con correo y luego entra con Google con **el mismo correo verificado**, las cuentas se vinculan automáticamente. Es una sola cuenta con dos formas de entrar.

## 3. Login

| Paso | Correo + contraseña | Google |
| --- | --- | --- |
| 1 | Correo + contraseña | Botón de Google |
| 2 | Código al correo (6 dígitos, 10 min) **o** código TOTP si lo configuró. Enlace "Usar un código de recuperación" | Solo si activó TOTP |
| 3 | Entra. Si no ha hecho el onboarding → onboarding; si no → Home | Igual |

- **Bloqueo:** 5 intentos fallidos de contraseña o código → espera de 15 minutos para ese correo, con aviso por correo al dueño.
- **"Recordar este dispositivo por 30 días":** casilla opcional que evita pedir el código en ese navegador. Valor configurable.

## 4. Olvidé mi contraseña

1. Ingresa su correo. La respuesta siempre es la misma, exista o no la cuenta ("Si el correo existe, te enviamos un código"), para no revelar qué correos están registrados.
2. Código de 6 dígitos al correo (10 min).
3. Nueva contraseña + confirmación.
4. Se **cierran todas las sesiones abiertas** y se envía un correo de aviso: "Tu contraseña cambió".

Las cuentas solo-Google no tienen contraseña. En el perfil pueden crear una si quieren entrar también con correo.

## 5. App autenticadora (TOTP)

- Se configura desde el perfil (o al final del registro): QR + clave manual → el usuario ingresa un código para confirmar.
- Se generan **10 códigos de recuperación** de un solo uso. Se muestran una vez y se pueden descargar.
- Desactivarla pide la contraseña (o volver a entrar con Google) y un código válido.
- Si pierde el celular y los códigos de recuperación, soporte puede resetear el 2FA desde el panel, tras verificar identidad por correo. Queda en el `audit_log`.

## 6. Sesiones

- Cookie de sesión `HttpOnly`, `Secure`, `SameSite=Lax`. Nada sensible en `localStorage`.
- Duración: 30 días con renovación por uso. Configurable.
- En el perfil: lista de sesiones activas (dispositivo, navegador, última actividad) con "Cerrar esta sesión" y "Cerrar todas".
- Cambiar la contraseña o desactivar el 2FA cierra las demás sesiones.

## 7. Edad mínima

- **MVP: solo mayores de 18 años.** Se pide la fecha de nacimiento en el onboarding (ver [`03-onboarding.md`](03-onboarding.md)) y la casilla "Soy mayor de 18 años" en el registro.
- Si la fecha indica menos de 18: se muestra un mensaje amable ("Por ahora la app es solo para mayores de 18"), la cuenta queda bloqueada y sus datos se borran a los 7 días.
- **Futuro (P-3):** cuentas de menores creadas por un padre, madre o tutor, con su consentimiento explícito y datos verificables. Requiere revisión legal (en Colombia, los datos de menores tienen protección reforzada). Ver [backlog de fase 2](../../specs/README.md#phase-2-backlog).

## 8. Cuenta del panel administrativo

Los administradores entran por la app del panel (otro subdominio) con correo + contraseña y **TOTP obligatorio**. No pueden entrar con Google (configurable). Roles en [`11-panel-admin.md`](11-panel-admin.md).

## 9. Borrar la cuenta

Desde el perfil: "Borrar mi cuenta" → confirma con la contraseña o Google → periodo de gracia de 14 días (puede arrepentirse entrando) → se borran los datos personales y los audios. Los datos de aprendizaje se anonimizan para métricas. Detalle en [`13-privacidad-y-datos.md`](13-privacidad-y-datos.md) §5.
