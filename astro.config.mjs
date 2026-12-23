import { defineConfig } from 'astro/config';
import { imageMetadata } from 'astro/assets/utils';
import { readFile } from 'node:fs/promises';

// All Markdown photos appear below the article cover. Avoid fetching a whole
// wedding gallery before the reader gets to its first image.
function lazyArticlePhotos() {
  async function visit(node) {
    if (node.tagName === 'img') {
      node.properties.loading = 'lazy';
      node.properties.decoding = 'async';
      const src = node.properties.src;
      if (typeof src === 'string' && src.startsWith('/images/') && !src.includes('..')) {
        const { width, height } = await imageMetadata(await readFile('public' + src), src);
        Object.assign(node.properties, { width, height });
      }
    }
    if (node.children) await Promise.all(node.children.map(visit));
  }
  return visit;
}

export default defineConfig({
  markdown: { rehypePlugins: [lazyArticlePhotos] },
  site: 'https://xpressdjs.com',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: { prefixDefaultLocale: false },
  },
});
