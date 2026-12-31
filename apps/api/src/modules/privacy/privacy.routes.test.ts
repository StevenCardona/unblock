import { legalDocumentSchema } from '@unblock/contracts/privacy/legal-document';
import { legalDocuments } from '@unblock/db/schema/privacy/legal-documents';
import supertest from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { buildApp } from '@/app';
import { createTestDependencies, type TestDependencies } from '@/testing/create-test-dependencies';
import { testEnv } from '@/testing/test-env';

const now = new Date('2027-01-15T12:00:00Z');

let dependencies: TestDependencies;

beforeAll(async () => {
  dependencies = await createTestDependencies({ clock: { now: () => now } });
});

afterAll(async () => {
  await dependencies.closeDatabase();
});

describe('GET /api/legal-documents/:kind/current', () => {
  it('returns the last published version, not one of the future', async () => {
    const privacyVersion = { kind: 'privacy' as const, bodyEs: 'Texto', bodyEn: 'Text' };
    await dependencies.database.insert(legalDocuments).values([
      { ...privacyVersion, version: '1.0', publishedAt: new Date('2027-01-10T00:00:00Z') },
      { ...privacyVersion, version: '2.0', publishedAt: new Date('2027-02-01T00:00:00Z') },
    ]);

    const response = await supertest(buildApp(dependencies, testEnv)).get('/api/legal-documents/privacy/current');

    expect(response.status).toBe(200);
    expect(legalDocumentSchema.parse(response.body)).toMatchObject({
      kind: 'privacy',
      version: '1.0',
      bodyEs: 'Texto',
    });
  });

  it('answers 400 to an unknown kind', async () => {
    const response = await supertest(buildApp(dependencies, testEnv)).get('/api/legal-documents/cookies/current');

    expect(response.status).toBe(400);
  });

  it('answers 404 when no version is published', async () => {
    await dependencies.database.delete(legalDocuments);

    const response = await supertest(buildApp(dependencies, testEnv)).get('/api/legal-documents/terms/current');

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ code: 'legal_document.not_found' });
  });
});
