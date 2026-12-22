import { defineConfig } from 'astro/config';

// All Markdown photos appear below the article cover. Avoid fetching a whole
// wedding gallery before the reader gets to its first image.
function lazyArticlePhotos() {
  function visit(node) {
    if (node.tagName === 'img') {
      node.properties.loading = 'lazy';
      node.properties.decoding = 'async';
    }
    node.children?.forEach(visit);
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
