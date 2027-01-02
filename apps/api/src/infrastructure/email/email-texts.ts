import type { UiLanguage } from '@unblock/contracts/profile/ui-language';

import type { EmailContent } from './email.ts';

/** `code`, shown large, and `link` go on their own line between the two paragraphs. */
export type EmailText = { subject: string; intro: string; code?: string; link?: string; outro: string };

/** Copy of every email. Tone: KB 17 §5; the subject never carries the code. */
export function getEmailText(content: EmailContent, locale: UiLanguage): EmailText {
  return locale === 'es' ? getSpanishText(content) : getEnglishText(content);
}

function getSpanishText(content: EmailContent): EmailText {
  switch (content.template) {
    case 'verification-code':
      return {
        subject: 'Confirma tu correo',
        intro: 'Este es tu código para confirmar tu correo:',
        code: content.variables.code,
        outro: `Vence en ${content.variables.expiresInMinutes.toString()} minutos. Si no creaste una cuenta, ignora este correo.`,
      };
    case 'sign-in-code':
      return {
        subject: 'Tu código para entrar',
        intro: 'Este es tu código para entrar:',
        code: content.variables.code,
        outro: `Vence en ${content.variables.expiresInMinutes.toString()} minutos. Si no fuiste tú, alguien tiene tu contraseña: cámbiala.`,
      };
    case 'reset-code':
      return {
        subject: 'Código para cambiar tu contraseña',
        intro: 'Este es tu código para crear una contraseña nueva:',
        code: content.variables.code,
        outro: `Vence en ${content.variables.expiresInMinutes.toString()} minutos. Si no lo pediste, ignora este correo: tu contraseña sigue igual.`,
      };
    case 'password-changed':
      return {
        subject: 'Tu contraseña cambió',
        intro: 'Tu contraseña cambió y cerramos todas tus sesiones abiertas.',
        outro: 'Si no fuiste tú, usa «Olvidé mi contraseña» ahora mismo para recuperar tu cuenta.',
      };
    case 'already-registered':
      return {
        subject: 'Ya tienes una cuenta',
        intro:
          'Alguien intentó crear una cuenta con este correo, pero ya tienes una. Entra con tu correo y tu contraseña.',
        outro: 'Si no la recuerdas, usa «Olvidé mi contraseña». Si no fuiste tú, ignora este correo: nada cambió.',
      };
    case 'sign-in-locked':
      return {
        subject: 'Pausamos el ingreso a tu cuenta',
        intro: `Hubo varios intentos fallidos de entrar a tu cuenta, así que pausamos el ingreso durante ${content.variables.lockoutMinutes.toString()} minutos.`,
        outro: 'Si fuiste tú, espera e inténtalo de nuevo. Si no, cambia tu contraseña cuando termine la pausa.',
      };
    case 'admin-invitation':
      return {
        subject: 'Tu acceso al panel de Unblock',
        intro: 'Ya tienes una cuenta en el panel del equipo. Crea tu contraseña aquí con este mismo correo:',
        link: content.variables.setPasswordUrl,
        outro: 'La primera vez te pediremos activar una app autenticadora. Tenla lista en tu teléfono.',
      };
  }
}

function getEnglishText(content: EmailContent): EmailText {
  switch (content.template) {
    case 'verification-code':
      return {
        subject: 'Confirm your email',
        intro: 'This is your code to confirm your email:',
        code: content.variables.code,
        outro: `It expires in ${content.variables.expiresInMinutes.toString()} minutes. If you did not create an account, ignore this email.`,
      };
    case 'sign-in-code':
      return {
        subject: 'Your sign-in code',
        intro: 'This is your code to sign in:',
        code: content.variables.code,
        outro: `It expires in ${content.variables.expiresInMinutes.toString()} minutes. If this was not you, someone has your password: change it.`,
      };
    case 'reset-code':
      return {
        subject: 'Your code to change your password',
        intro: 'This is your code to create a new password:',
        code: content.variables.code,
        outro: `It expires in ${content.variables.expiresInMinutes.toString()} minutes. If you did not ask for it, ignore this email: your password is still the same.`,
      };
    case 'password-changed':
      return {
        subject: 'Your password changed',
        intro: 'Your password changed and we closed all your open sessions.',
        outro: 'If this was not you, use “Forgot my password” right now to recover your account.',
      };
    case 'already-registered':
      return {
        subject: 'You already have an account',
        intro:
          'Someone tried to create an account with this email, but you already have one. Sign in with your email and your password.',
        outro: 'If you forgot it, use “Forgot my password”. If this was not you, ignore this email: nothing changed.',
      };
    case 'sign-in-locked':
      return {
        subject: 'We paused sign-in to your account',
        intro: `Someone failed several times to sign in to your account, so we paused sign-in for ${content.variables.lockoutMinutes.toString()} minutes.`,
        outro: 'If it was you, wait and try again. If not, change your password when the pause ends.',
      };
    case 'admin-invitation':
      return {
        subject: 'Your access to the Unblock panel',
        intro: 'You now have an account in the team panel. Create your password here with this same email:',
        link: content.variables.setPasswordUrl,
        outro: 'The first time we will ask you to set up an authenticator app. Have it ready on your phone.',
      };
  }
}
