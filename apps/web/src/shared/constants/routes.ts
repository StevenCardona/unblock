import type { Route } from 'next';

/** Address of every product screen. `as Route` marks a variable part, or a page that arrives with a later spec. */
export const routes = {
  map: (): Route => '/map',
  world: (worldKey: string): Route => `/map/worlds/${worldKey}` as Route,
  onboarding: (): Route => '/onboarding',
  avatar: (): Route => '/avatar',
  offline: (): Route => '/offline',
  study: () => '/study' as Route, // S32
  signUp: (): Route => '/sign-up',
  verifyEmail: (): Route => '/verify',
  signIn: (): Route => '/sign-in',
  secondFactor: (): Route => '/sign-in/verify',
  forgotPassword: (): Route => '/forgot-password',
};
