import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { translated, withTrailingSlash } from '../i18n/ui';
import {
  blogLastmod,
  isGitHistoryAvailable,
  staticPageLastmod,
} from '../../lib/sitemap-lastmod.js';

const SITE = 'https://xpressdjs.com';

// Unlisted/private pages to keep out of the sitemap.
const exclude = new Set(['/photobooth-templates']);

// Indexable English-only pages (no Spanish translation) — emitted without
// hreflang alternates so we never point search engines at a missing /es page.
const enOnly = ['/lgbtq-wedding-dj-south-florida', '/keychain-photo-booth-station'];

const loc = (path: string) => SITE + withTrailingSlash(path);

const BLOG_EN = /^\/wedding-blog\/([^/]+)\/$/;
const BLOG_ES = /^\/es\/wedding-blog\/([^/]+)\/$/;

export const GET: APIRoute = async () => {
  const routes = Array.from(translated).filter((r) => !exclude.has(r));
  const emitted = new Set<string>();
  const blocks: string[] = [];

  const blogDates = new Map<string, string>();
  for (const post of await getCollection('blog')) {
    const lm = blogLastmod(post.data);
    if (lm) blogDates.set(post.slug, lm);
  }
  const blogEsDates = new Map<string, string>();
  for (const post of await getCollection('blogEs')) {
    const lm = blogLastmod(post.data);
    if (lm) blogEsDates.set(post.slug, lm);
  }

  const gitOk = isGitHistoryAvailable();

  const lastmodFor = (url: string): string | null => {
    const path = url.slice(SITE.length);
    const enBlog = path.match(BLOG_EN);
    if (enBlog) return blogDates.get(enBlog[1]) ?? null;
    const esBlog = path.match(BLOG_ES);
    if (esBlog) return blogEsDates.get(esBlog[1]) ?? null;
    return staticPageLastmod(path, { available: gitOk });
  };

  const lastmodTag = (url: string) => {
    const lm = lastmodFor(url);
    return lm ? `<lastmod>${lm}</lastmod>` : '';
  };

  const altBlock = (en: string, es: string) =>
    `<xhtml:link rel="alternate" hreflang="en" href="${en}"/>` +
    `<xhtml:link rel="alternate" hreflang="es" href="${es}"/>` +
    `<xhtml:link rel="alternate" hreflang="x-default" href="${en}"/>`;

  const addEnOnly = (url: string) => {
    if (emitted.has(url)) return;
    emitted.add(url);
    blocks.push(`<url><loc>${url}</loc>${lastmodTag(url)}</url>`);
  };

  const addPair = (en: string, es: string) => {
    if (emitted.has(en)) return;
    emitted.add(en);
    emitted.add(es);
    const alts = altBlock(en, es);
    blocks.push(`<url><loc>${en}</loc>${lastmodTag(en)}${alts}</url>`);
    blocks.push(`<url><loc>${es}</loc>${lastmodTag(es)}${alts}</url>`);
  };

  for (const r of enOnly) addEnOnly(loc(r));

  for (const r of routes) {
    addPair(loc(r), loc(r === '/' ? '/es/' : '/es' + r));
  }

  // Auto-include every blog post so new posts never need a manual sitemap edit.
  // Posts with a Spanish translation (a matching slug in the blogEs collection)
  // get hreflang alternates; the rest are emitted English-only.
  const esSlugs = new Set((await getCollection('blogEs')).map((p) => p.slug));
  for (const post of await getCollection('blog')) {
    const en = loc(`/wedding-blog/${post.slug}`);
    if (emitted.has(en)) continue;
    if (esSlugs.has(post.slug)) {
      addPair(en, loc(`/es/wedding-blog/${post.slug}`));
    } else {
      addEnOnly(en);
    }
  }

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    blocks.join('\n') +
    `\n</urlset>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
