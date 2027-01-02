import { getRequestConfig } from 'next-intl/server';

import messages from '@messages/es.json';

/** The panel speaks only Spanish (admin.md). Its times are in UTC, like the ones the API stores. */
export default getRequestConfig(() => Promise.resolve({ locale: 'es', messages, timeZone: 'UTC' }));
