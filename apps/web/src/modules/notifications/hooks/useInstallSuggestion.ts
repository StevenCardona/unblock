import { useEffect, useState } from 'react';

import {
  countCurrentSession,
  isInstallSuggestionDue,
  rememberInstallDismissed,
} from '@/modules/notifications/utils/installSuggestionStorage';
import { isIosBrowser } from '@/modules/notifications/utils/isIosBrowser';

/** Chrome, Edge and Android send this event when the web can be installed. TypeScript does not know it. */
type BeforeInstallPromptEvent = Event & { prompt: () => Promise<unknown> };

type InstallSuggestion = { kind: 'browser'; install: () => void } | { kind: 'ios' };

type UseInstallSuggestion = {
  suggestion: InstallSuggestion | undefined;
  dismiss: () => void;
};

/** Suggests installing the app from the second session on, until the learner dismisses it. */
export function useInstallSuggestion(): UseInstallSuggestion {
  const [suggestion, setSuggestion] = useState<InstallSuggestion>();

  useEffect(() => {
    countCurrentSession();
    const isInstalled = window.matchMedia('(display-mode: standalone)').matches;
    if (isInstalled || !isInstallSuggestionDue()) {
      return;
    }

    if (isIosBrowser()) {
      // Only the browser knows this, so the first paint cannot include it
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one update, after hydration
      setSuggestion({ kind: 'ios' });

      return;
    }

    function offerInstall(event: Event): void {
      // Keeps the browser's own banner away: ours opens its dialog
      event.preventDefault();
      const installEvent = event as BeforeInstallPromptEvent;
      setSuggestion({
        kind: 'browser',
        install: () => {
          // Whatever the learner answers in the browser's dialog, we do not ask again
          rememberInstallDismissed();
          setSuggestion(undefined);
          void installEvent.prompt();
        },
      });
    }

    window.addEventListener('beforeinstallprompt', offerInstall);

    return () => {
      window.removeEventListener('beforeinstallprompt', offerInstall);
    };
  }, []);

  function dismiss(): void {
    rememberInstallDismissed();
    setSuggestion(undefined);
  }

  return { suggestion, dismiss };
}
