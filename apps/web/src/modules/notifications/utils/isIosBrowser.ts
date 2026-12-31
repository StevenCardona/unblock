/** iPhone and iPad install from the Share menu: they have no install prompt. */
export function isIosBrowser(): boolean {
  const isIpadAsMac = navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1;

  return /iPhone|iPad/.test(navigator.userAgent) || isIpadAsMac;
}
