import type { Route } from 'next';

/** Address of every product screen. `as Route` marks the ones whose page arrives with a later spec. */
export const routes = {
  map: (): Route => '/map',
  offline: (): Route => '/offline',
  study: () => '/study' as Route, // S32
  signUp: () => '/sign-up' as Route, // S11
  signIn: () => '/sign-in' as Route, // S11
};
