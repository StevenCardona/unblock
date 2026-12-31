import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { JsonLd } from './JsonLd';

describe('JsonLd', () => {
  it('escapes text that tries to close the script', () => {
    const markup = renderToStaticMarkup(<JsonLd structuredData={{ name: '</script><img src=x>' }} />);

    expect(markup).toBe(
      String.raw`<script type="application/ld+json">{"name":"\u003c/script>\u003cimg src=x>"}</script>`,
    );
  });
});
