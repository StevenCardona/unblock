import { routes } from '@/shared/constants/routes';

/** A full page load, so nothing of the sign-in stays in memory. */
export function openPanel(): void {
  window.location.assign(routes.home());
}
