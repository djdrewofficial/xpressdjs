// Lightweight i18n helpers + UI dictionary for the site chrome (nav, footer,
// language toggle). Page body copy lives in the per-locale page files
// (English under /, Spanish under /es/).

export const locales = ['en', 'es'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

// English routes that have a Spanish translation. Add slugs here as pages are
// translated so the nav/footer/toggle automatically link to the /es version.
export const translated = new Set<string>([
  '/',
  '/the-experience',
  '/pricing',
  '/check-availability',
  '/consult',
  '/djs',
  '/dj-drew-segura',
  '/djatomic',
  '/djphil',
  '/djrere',
  '/djnaqeeb',
  '/corporate-events',
  '/keychain-photo-booth-station',
  '/palm-beach-wedding-dj',
  '/lgbtq-wedding-dj-south-florida',
  '/epic-extras-1/live-musicians',
  '/epic-extras-1/co2-cannon',
  '/epic-extras-1/hora-loca',
  '/services',
  '/services/djs',
  '/services/av-rentals',
  '/services/fort-lauderdale-wedding-dj',
  '/epic-extras-1',
  '/epic-extras-1/lighting',
  '/epic-extras-1/dancing-on-the-clouds',
  '/epic-extras-1/cold-sparks',
  '/south-florida-photo-booth-rental',
  '/glam-booth',
  '/photobooth-templates',
  '/wedding-content-creator',
  '/vibo',
  '/wedding-dj-miami',
  '/about-xpress-entertainment',
  '/reviews',
  '/careers',
  '/privacy-policy',
  '/delete-account',
  '/terms-of-service',
  '/wedding-blog',
  '/wedding-blog/how-much-does-a-wedding-dj-cost-south-florida',
  '/wedding-blog/eastpointe-country-club-wedding-live-sax',
  '/wedding-blog/anita-abia-briza-on-the-bay',
  '/wedding-blog/saman-alejandro-villa-toscana-miami-wedding-dj',
  '/wedding-blog/zianny-dominic-rainy-day-villa-toscana-wedding',
  '/wedding-blog/how-to-choose-the-perfect-dj-for-your-wedding',
  '/wedding-blog/how-to-keep-the-dance-floor-packed-all-night',
  '/wedding-blog/music-trends-for-weddings-in-south-florida',
  '/wedding-blog/multicultural-wedding-dj-south-florida',
  '/wedding-blog/dancing-on-the-clouds-first-dance-south-florida',
]);

/** Current locale from the URL ( /es/... => 'es', otherwise 'en' ). */
export function getLocale(url: URL): Locale {
  return url.pathname === '/es' || url.pathname.startsWith('/es/') ? 'es' : 'en';
}

/** Normalize any pathname to its English-route form (strip /es, trailing slash). */
export function toEnPath(pathname: string): string {
  let p = pathname.replace(/^\/es(?=\/|$)/, '');
  if (!p) p = '/';
  if (p.length > 1) p = p.replace(/\/$/, '');
  return p;
}

/** Whether an English route has a Spanish version yet. */
export function hasES(enPath: string): boolean {
  return translated.has(enPath);
}

/** Ensure an internal path ends with a trailing slash (roots stay `/` and `/es/`). */
export function withTrailingSlash(path: string): string {
  if (!path || path === '/') return '/';
  if (path === '/es' || path === '/es/') return '/es/';
  const hashIdx = path.indexOf('#');
  const queryIdx = path.indexOf('?');
  let cut = path.length;
  if (hashIdx >= 0) cut = Math.min(cut, hashIdx);
  if (queryIdx >= 0) cut = Math.min(cut, queryIdx);
  const base = path.slice(0, cut);
  const suffix = path.slice(cut);
  const slashed = base.endsWith('/') ? base : `${base}/`;
  return slashed + suffix;
}

/** Build an href for an English route in the requested locale (graceful fallback to English when not translated). */
export function localize(enPath: string, locale: Locale): string {
  let path: string;
  if (locale === 'en') path = enPath;
  else if (!translated.has(enPath)) path = enPath; // not translated yet -> serve English
  else path = enPath === '/' ? '/es/' : '/es' + enPath;
  return withTrailingSlash(path);
}

type NavDict = {
  experience: string; djs: string; services: string; epicExtras: string;
  pricing: string; blog: string; about: string; reviews: string; checkDate: string;
  djDrew: string; djAtomic: string; djPhil: string; djReRe: string; djNaqeeb: string; allDjs: string;
  allServices: string; avRentals: string; photoBooths: string; glamBooth: string; photoTemplates: string; contentCreator: string; planningApp: string;
  overview: string; clouds: string; coldSparks: string; lighting: string;
};
type FootDict = {
  tagline: string; explore: string; home: string; theExperience: string;
  services: string; pricing: string; weddingBlog: string; about: string;
  servicesHead: string; weddingDjs: string; avRentals: string; photoBooths: string; epicExtras: string;
  contentCreator: string; planningApp: string; contact: string;
  ftlWedding: string; miamiWedding: string; serviceArea: string;
  checkAvailability: string; rightsSuffix: string; tagline2: string;
  legal: string; privacy: string; deleteAccount: string; terms: string; privacyChoices: string;
};

export const ui: Record<Locale, { nav: NavDict; foot: FootDict; toggle: string }> = {
  en: {
    nav: {
      experience: 'Experience', djs: 'DJs', services: 'Services', epicExtras: 'Epic Extras',
      pricing: 'Pricing', blog: 'Blog', about: 'About', reviews: 'Reviews', checkDate: 'Check Your Date',
      djDrew: 'Drew Segura', djAtomic: 'DJ Atomic', djPhil: 'DJ Phil', djReRe: 'DJ ReRe', djNaqeeb: 'DJ Naqeeb', allDjs: 'All DJs →',
      allServices: 'All Services', avRentals: 'A/V Rentals', photoBooths: 'Photo Booths', glamBooth: 'Glam Booth', photoTemplates: 'Photo Booth Templates', contentCreator: 'Content Creator', planningApp: 'Xpress DJs App',
      overview: 'Overview', clouds: 'Dancing on the Clouds', coldSparks: 'Cold Sparks', lighting: 'Lighting & Monogram',
    },
    foot: {
      tagline: 'Wedding DJs, MCs and production for Miami, Fort Lauderdale and Palm Beach since 2016.',
      explore: 'Explore', home: 'Home', theExperience: 'The Experience', services: 'Services',
      pricing: 'Pricing', weddingBlog: 'Wedding Blog', about: 'About',
      servicesHead: 'Services', weddingDjs: 'Wedding DJs', avRentals: 'A/V Rentals', photoBooths: 'Photo Booths', epicExtras: 'Epic Extras',
      contentCreator: 'Content Creator', planningApp: 'Xpress DJs App', contact: 'Contact',
      ftlWedding: 'Fort Lauderdale Wedding DJ', miamiWedding: 'Miami Wedding DJ',
      serviceArea: 'Serving Miami-Dade, Broward & Palm Beach',
      checkAvailability: 'Check Your Date', rightsSuffix: 'All rights reserved.',
      tagline2: 'The Ultimate Wedding Experience.',
      legal: 'Legal', privacy: 'Privacy Policy', deleteAccount: 'Delete Account',
      terms: 'Terms of Service', privacyChoices: 'Privacy choices',
    },
    toggle: '¿Prefieres en español?',
  },
  es: {
    nav: {
      experience: 'Experiencia', djs: 'DJs', services: 'Servicios', epicExtras: 'Extras Épicos',
      pricing: 'Precios', blog: 'Blog', about: 'Nosotros', reviews: 'Reseñas', checkDate: 'Consulta tu Fecha',
      djDrew: 'Drew Segura', djAtomic: 'DJ Atomic', djPhil: 'DJ Phil', djReRe: 'DJ ReRe', djNaqeeb: 'DJ Naqeeb', allDjs: 'Todos los DJs →',
      allServices: 'Todos los Servicios', avRentals: 'Renta de Audio y Video', photoBooths: 'Cabinas de Fotos', glamBooth: 'Glam Booth', photoTemplates: 'Plantillas de Cabina', contentCreator: 'Creador de Contenido', planningApp: 'Xpress DJs App',
      overview: 'Resumen', clouds: 'Bailando en las Nubes', coldSparks: 'Chispas Frías', lighting: 'Iluminación y Monograma',
    },
    foot: {
      tagline: 'DJs, MCs y producción para bodas en Miami, Fort Lauderdale y Palm Beach desde 2016.',
      explore: 'Explorar', home: 'Inicio', theExperience: 'La Experiencia', services: 'Servicios',
      pricing: 'Precios', weddingBlog: 'Blog de Bodas', about: 'Nosotros',
      servicesHead: 'Servicios', weddingDjs: 'DJs de Bodas', avRentals: 'Renta de Audio y Video', photoBooths: 'Cabinas de Fotos', epicExtras: 'Extras Épicos',
      contentCreator: 'Creador de Contenido', planningApp: 'Xpress DJs App', contact: 'Contacto',
      ftlWedding: 'DJ de Bodas en Fort Lauderdale', miamiWedding: 'DJ de Bodas en Miami',
      serviceArea: 'Servimos Miami-Dade, Broward y Palm Beach',
      checkAvailability: 'Consulta tu Fecha', rightsSuffix: 'Todos los derechos reservados.',
      tagline2: 'La Máxima Experiencia de Bodas.',
      legal: 'Legal', privacy: 'Política de Privacidad', deleteAccount: 'Eliminar cuenta',
      terms: 'Términos de Servicio', privacyChoices: 'Opciones de privacidad',
    },
    toggle: 'View in English',
  },
};

export function t(locale: Locale) {
  return ui[locale];
}
