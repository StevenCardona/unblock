import type { Email, RenderedEmail } from './email.ts';
import { getEmailText } from './email-texts.ts';

/** Builds the subject and both bodies. No value written by a person enters the HTML, so nothing needs escaping. */
export function renderEmail({ content, locale }: Pick<Email, 'content' | 'locale'>): RenderedEmail {
  const { subject, intro, code, link, outro } = getEmailText(content, locale);
  const paragraphs = [intro, ...(code ? [code] : []), ...(link ? [link] : []), outro];
  const htmlParagraphs = paragraphs.map((paragraph) => {
    if (paragraph === code) {
      return `<p style="font-size:32px;font-weight:700;letter-spacing:8px">${paragraph}</p>`;
    }

    return paragraph === link ? `<p><a href="${link}">${link}</a></p>` : `<p>${paragraph}</p>`;
  });

  return {
    subject,
    text: paragraphs.join('\n\n'),
    html: `<!doctype html><html lang="${locale}"><body style="font-family:sans-serif;font-size:16px;line-height:1.5">${htmlParagraphs.join('')}</body></html>`,
  };
}
