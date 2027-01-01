const closedKey = 'unblock.englishSuggestionClosed';
const listeners = new Set<() => void>();

export function isEnglishSuggestionDue(): boolean {
  return navigator.language.startsWith('en') && localStorage.getItem(closedKey) === null;
}

export function rememberEnglishSuggestionClosed(): void {
  localStorage.setItem(closedKey, 'true');
  listeners.forEach((notify) => {
    notify();
  });
}

export function subscribeToEnglishSuggestion(notify: () => void): () => void {
  listeners.add(notify);

  return () => {
    listeners.delete(notify);
  };
}
