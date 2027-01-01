const pendingEmailKey = 'unblock.pendingEmail';

/**
 * The email that waits for its code, for the screen that asks for it. It survives a reload and disappears with the tab;
 * it never goes in the URL, where history and analytics would keep it.
 */
export function savePendingEmail(email: string): void {
  sessionStorage.setItem(pendingEmailKey, email);
}

export function readPendingEmail(): string | null {
  return sessionStorage.getItem(pendingEmailKey);
}

export function clearPendingEmail(): void {
  sessionStorage.removeItem(pendingEmailKey);
}
