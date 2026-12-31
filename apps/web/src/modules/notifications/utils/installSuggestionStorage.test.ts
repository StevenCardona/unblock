import { beforeEach, describe, expect, it, vi } from 'vitest';

import { countCurrentSession, isInstallSuggestionDue, rememberInstallDismissed } from './installSuggestionStorage';

function createStorage(): Pick<Storage, 'getItem' | 'setItem'> {
  const entries = new Map<string, string>();

  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => {
      entries.set(key, value);
    },
  };
}

function startSession(): void {
  vi.stubGlobal('sessionStorage', createStorage());
  countCurrentSession();
}

describe('install suggestion', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createStorage());
    startSession();
  });

  it('waits for the second session', () => {
    expect(isInstallSuggestionDue()).toBe(false);

    startSession();

    expect(isInstallSuggestionDue()).toBe(true);
  });

  it('counts a session once, however many pages it opens', () => {
    countCurrentSession();
    countCurrentSession();

    expect(isInstallSuggestionDue()).toBe(false);
  });

  it('does not come back after it is dismissed', () => {
    startSession();
    rememberInstallDismissed();
    startSession();

    expect(isInstallSuggestionDue()).toBe(false);
  });
});
