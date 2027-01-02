import type esMessages from '@messages/es.json';

declare module 'next-intl' {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- next-intl reads this interface
  interface AppConfig {
    Messages: typeof esMessages;
  }
}
