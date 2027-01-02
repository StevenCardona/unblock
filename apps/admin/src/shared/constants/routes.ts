import type { Route } from 'next';

/** Address of every screen of the panel. */
export const routes = {
  signIn: (): Route => '/sign-in',
  forgotPassword: (): Route => '/forgot-password',
  home: (): Route => '/',
  admins: (): Route => '/admins',
  audit: (): Route => '/audit',
};
