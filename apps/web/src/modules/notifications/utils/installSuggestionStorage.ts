const sessionCountKey = 'unblock.sessionCount';
const countedSessionKey = 'unblock.sessionCounted';
const dismissedKey = 'unblock.installDismissed';

const sessionsBeforeSuggestion = 2; // KB 16 §1

/**
 * Adds the current browser session to a count kept on this device, once per session.
 * Good enough to choose when to suggest installing; real sessions are counted by the API (S37).
 */
export function countCurrentSession(): void {
  if (sessionStorage.getItem(countedSessionKey) !== null) {
    return;
  }

  sessionStorage.setItem(countedSessionKey, 'true');
  localStorage.setItem(sessionCountKey, String(readSessionCount() + 1));
}

export function isInstallSuggestionDue(): boolean {
  return localStorage.getItem(dismissedKey) === null && readSessionCount() >= sessionsBeforeSuggestion;
}

export function rememberInstallDismissed(): void {
  localStorage.setItem(dismissedKey, 'true');
}

function readSessionCount(): number {
  return Number(localStorage.getItem(sessionCountKey) ?? 0);
}
