import enMessages from '@messages/en.json';
import esMessages from '@messages/es.json';
import { describe, expect, it } from 'vitest';

function listKeys(messages: object, parentKey = ''): string[] {
  return Object.entries(messages).flatMap(([key, message]: [string, unknown]) => {
    const fullKey = `${parentKey}${key}`;

    return typeof message === 'object' && message !== null ? listKeys(message, `${fullKey}.`) : [fullKey];
  });
}

describe('messages', () => {
  it('has the same keys in Spanish and English', () => {
    expect(listKeys(enMessages).sort()).toEqual(listKeys(esMessages).sort());
  });
});
