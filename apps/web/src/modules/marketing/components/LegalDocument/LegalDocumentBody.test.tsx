import esMessages from '@messages/es.json';
import { createTranslator } from 'next-intl';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getCachedLegalDocument } from '@/modules/marketing/utils/getCachedLegalDocument';

import { LegalDocumentBody } from './LegalDocumentBody';

vi.mock('@/modules/marketing/utils/getCachedLegalDocument', () => ({ getCachedLegalDocument: vi.fn() }));
vi.mock('next/server', () => ({ connection: () => Promise.resolve() }));
vi.mock('./LegalDocumentError', () => ({ LegalDocumentError: () => 'could not load' }));
// These only work inside a Next.js request
vi.mock('next-intl/server', () => ({
  getLocale: () => Promise.resolve('es'),
  getTranslations: () =>
    Promise.resolve(createTranslator({ locale: 'es', messages: esMessages, namespace: 'marketing.legal' })),
  getFormatter: () => Promise.resolve({ dateTime: () => '1 de enero de 2026' }),
}));

function publish(bodyEs: string): void {
  vi.mocked(getCachedLegalDocument).mockResolvedValue({
    kind: 'terms',
    version: '1.0',
    bodyEs,
    bodyEn: 'English text',
    publishedAt: '2026-01-01T00:00:00.000Z',
  });
}

describe('LegalDocumentBody', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('shows the text in force with its version, without repeating the title', async () => {
    publish('# Términos\n\n## Tu cuenta\n\nEs **personal**.');

    const html = renderToStaticMarkup(await LegalDocumentBody({ kind: 'terms' }));

    expect(html).toContain('Versión 1.0 · vigente desde el 1 de enero de 2026');
    expect(html).toContain('<h2>Tu cuenta</h2>');
    expect(html).toContain('<strong>personal</strong>');
    expect(html).not.toContain('<h1>');
    expect(html).not.toContain('English text');
  });

  it('never lets a text add HTML or run a script', async () => {
    publish('<script>alert(1)</script>\n\n[pulsa](javascript:alert(1)) <img src=x onerror=alert(1)>');

    const html = renderToStaticMarkup(await LegalDocumentBody({ kind: 'terms' }));

    expect(html).not.toContain('<script');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('javascript:');
  });

  it('offers to try again when the API does not answer', async () => {
    vi.mocked(getCachedLegalDocument).mockRejectedValue(new Error('unreachable'));

    expect(renderToStaticMarkup(await LegalDocumentBody({ kind: 'terms' }))).toBe('could not load');
  });
});
