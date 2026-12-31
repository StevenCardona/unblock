import type esMessages from '@messages/es.json';

import type { AppLocale } from './routing';

declare module 'next-intl' {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- next-intl reads this interface
  interface AppConfig {
    Locale: AppLocale;
    Messages: typeof esMessages;
  }
}
