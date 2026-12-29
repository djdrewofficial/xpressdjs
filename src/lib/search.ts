// Use the language-neutral route so a translation cannot reintroduce an
// unlisted page. Keep visitor navigation and booking links fully available.
const unlisted = new Set([
  '/djphil', '/djrere', // independent artists with their own brands
  '/consult', '/drewplanning', '/photobooth-templates',
  '/links', '/drew-links', '/404',
]);
export const isSearchPage = (englishPath: string) => !unlisted.has(englishPath);
