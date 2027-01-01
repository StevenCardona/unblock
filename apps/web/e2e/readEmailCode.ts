import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { expect } from '@playwright/test';

const apiLog = path.join(import.meta.dirname, 'api.log');

/** The code of the last email to this address, from the log of the API (console transport). */
export async function readEmailCode(email: string): Promise<string> {
  let code = '';

  await expect(async () => {
    const lastEmail = (await readFile(apiLog, 'utf8')).split(`--- Email to ${email}\n`).slice(1).at(-1);

    code = /\b\d{6}\b/.exec(lastEmail ?? '')?.[0] ?? '';
    expect(code, 'an email with a code').not.toBe('');
  }).toPass({ timeout: 15_000 });

  return code;
}
