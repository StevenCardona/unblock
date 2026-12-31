type JsonLdProps = {
  structuredData: Record<string, unknown>;
};

/** Structured data for search engines. `<` is escaped so no text can close the script (seo.md §6). */
export function JsonLd({ structuredData }: JsonLdProps) {
  const json = JSON.stringify(structuredData).replaceAll('<', String.raw`\u003c`);

  // eslint-disable-next-line no-restricted-syntax -- the single allowed place: escaped JSON, never HTML (D-55)
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
