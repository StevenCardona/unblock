import { createHmac } from 'node:crypto';

import type { AdminRole } from '@unblock/contracts/admin/admin-role';
import type { Express } from 'express';
import supertest from 'supertest';

import { AdminsRepository } from '@/modules/auth/repositories/admins.repository';

import { testAdminOrigin, type TestDependencies } from './create-test-dependencies.ts';
import { testPassword, waitForCode } from './create-test-session.ts';

type AdminBrowser = ReturnType<typeof createAdminBrowser>;

type Authenticator = { totpUri: string; backupCodes: string[] };

/** A browser on the panel: it keeps its cookies between requests and sends the origin of the panel. */
export function createAdminBrowser(app: Express) {
  return supertest.agent(app).set('origin', testAdminOrigin);
}

/** An account of the team that already created its password, as its owner would, but has no authenticator app yet. */
export async function createTestAdminAccount(
  app: Express,
  { database, emailSender }: TestDependencies,
  { email, role }: { email: string; role: AdminRole },
): Promise<string> {
  const adminId = await new AdminsRepository(database).insert({ name: 'Ana Team', email, role });
  const browser = createAdminBrowser(app);

  await browser.post('/api/admin/auth/email-otp/request-password-reset').send({ email }).expect(200);
  const code = await waitForCode(emailSender, email, 'reset-code');
  await browser
    .post('/api/admin/auth/email-otp/reset-password')
    .send({ email, otp: code, password: testPassword })
    .expect(200);

  return adminId;
}

/** Enters the panel for the first time and sets up the authenticator app. */
export async function setUpAuthenticator(browser: AdminBrowser, email: string): Promise<Authenticator> {
  await browser.post('/api/admin/auth/sign-in/email').send({ email, password: testPassword }).expect(200);
  const answer = await browser.post('/api/admin/auth/two-factor/enable').send({ password: testPassword }).expect(200);
  const { totpURI: totpUri, backupCodes } = answer.body as { totpURI: string; backupCodes: string[] };

  await browser
    .post('/api/admin/auth/two-factor/verify-totp')
    .send({ code: createTotpCode(totpUri) })
    .expect(200);

  return { totpUri, backupCodes };
}

/** A team member already inside the panel. */
export async function createTestAdmin(
  app: Express,
  dependencies: TestDependencies,
  account: { email: string; role: AdminRole },
) {
  const adminId = await createTestAdminAccount(app, dependencies, account);
  const browser = createAdminBrowser(app);
  const authenticator = await setUpAuthenticator(browser, account.email);

  return { adminId, browser, ...authenticator };
}

/** What the authenticator app shows now (RFC 6238: SHA-1, 30 seconds, 6 digits). */
export function createTotpCode(totpUri: string): string {
  const secret = decodeBase32(new URL(totpUri).searchParams.get('secret') ?? '');
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
  const digest = createHmac('sha1', secret).update(counter).digest();
  const offset = digest.readUInt8(digest.length - 1) & 0xf;
  const code = (digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;

  return code.toString().padStart(6, '0');
}

function decodeBase32(text: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = Array.from(text.replace(/=+$/, ''))
    .map((character) => alphabet.indexOf(character).toString(2).padStart(5, '0'))
    .join('');
  const bytes = bits.match(/.{8}/g) ?? [];

  return Buffer.from(bytes.map((byte) => Number.parseInt(byte, 2)));
}
