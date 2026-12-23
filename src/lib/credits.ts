// Central photographer-credit lookup, keyed by image path. Lets any page
// (blog hero, blog cards, etc.) show the right credit for a reused photo.
export interface Credit { name: string; href?: string; second?: {name:string; href:string} }

const eastpointe = {
  name: 'Jupiter Wedding Photo', href: 'https://www.jupiterweddingphoto.com/',
  second: { name: '@kristinashleyphotography_', href: 'https://www.instagram.com/kristinashleyphotography_/' },
};

const leo = { name: 'Leo Photographer', href: 'https://leophotographer.com/' };
const gc = { name: 'GC Media Miami', href: 'https://www.gcmediamiami.com' };
export const imageCredits: Record<string, Credit> = {
  '/images/eastpointe/sax.jpg': eastpointe,
  '/images/eastpointe/dance.jpg': eastpointe,
  '/images/eastpointe/celebration.jpg': eastpointe,
  '/images/eastpointe/first-dance.jpg': eastpointe,
  '/images/eastpointe/floor.jpg': eastpointe,
  '/images/eastpointe/live-sax.jpg': eastpointe,
  '/images/eastpointe/room.jpg': eastpointe,
  '/images/eastpointe/sax-set.jpg': eastpointe,
  '/images/eastpointe/toast.jpg': eastpointe,
  '/images/blog/anita-abia-briza/aisle.webp': leo,
  '/images/blog/anita-abia-briza/vows.webp': leo,
  '/images/blog/anita-abia-briza/recessional.webp': leo,
  '/images/blog/anita-abia-briza/reception.webp': leo,
  '/images/blog/anita-abia-briza/dance-circle.webp': leo,
  '/images/blog/anita-abia-briza/groom.webp': leo,
  '/images/blog/anita-abia-briza/toast.webp': leo,
  '/images/blog/anita-abia-briza/dance.webp': leo,
  '/images/blog/saman-alejandro-villa-toscana/07-co2-cannon-1199.webp': gc,
  '/images/blog/saman-alejandro-villa-toscana/05-first-dance-clouds-close-858.webp': gc,
  '/images/heroes/epic-extras-hero.jpg': { name: 'The Schau Photography', href: 'https://theschau.com/' },
  '/images/club-style-light-show.jpg': { name: 'Amarena Productions', href:'https://amarenaproductions.com/' },
  '/images/cold-spark-machines.jpg': { name: 'Amarena Productions', href:'https://amarenaproductions.com/' },
  '/images/heroes/lighting-hero.jpg': { name: 'Romina Raggio Photography', href:'https://rominaraggio.com/' },
  '/images/heroes/content-creator-hero.jpg': { name: 'E + B Photography and Film Co.', href: 'https://www.ebphotographyandfilmco.com/' },
  '/images/heroes/dancing-on-the-clouds-hero.jpg': { name: 'Sid Rashlich', href: 'https://photovsl.com/' },
  '/images/dj-drew-djing.jpg': { name: 'Sid Rashlich', href: 'https://photovsl.com/' },
  '/images/dancing-on-the-clouds.jpg': { name: 'Sid Rashlich', href: 'https://photovsl.com/' },
  '/images/heroes/pricing-hero.jpg': { name: 'Sid Rashlich', href: 'https://photovsl.com/' },
  '/images/heroes/dj-services-hero.jpg': { name: 'Romina Raggio Photography', href: 'https://rominaraggio.com/' },
  '/images/heroes/wedding-blog-hero.jpg': { name: 'Romina Raggio Photography', href: 'https://rominaraggio.com/' },
  '/images/atmosphere-lighting.jpg': { name: 'Romina Raggio Photography', href: 'https://rominaraggio.com/' },
  '/images/vibing-on-the-dance-floor.jpg': { name: 'The Schau Photography', href: 'https://theschau.com/' },
  '/images/heroes/dj-drew-hero.jpg': { name: 'The Schau Photography', href: 'https://theschau.com/' },
  '/images/heroes/services-hero.jpg': { name: 'Jupiter Wedding Photo', href: 'https://www.jupiterweddingphoto.com/' },
  '/images/sax-live-dance-floor.jpg': { name: 'Jupiter Wedding Photo', href: 'https://www.jupiterweddingphoto.com/' },
  '/images/couple-grand-entrance.jpg': { name: 'Scribbled Moments Photography', href: 'https://www.scribbledmomentsphotography.com/' },
  '/images/heroes/about-hero.jpg': { name: 'Cassandra Trcka Photography', href: 'https://www.cassandratrckaphotography.com/' },
  '/images/drew-newlyweds-dance-floor.jpg': { name: 'E + B Photography and Film Co.', href: 'https://www.ebphotographyandfilmco.com/' },
  '/images/lgbtq-first-dance-clouds-cold-sparks.jpg': { name: 'Amarena Productions', href: 'https://amarenaproductions.com/' },
  '/images/lesbian-couple-first-dance.jpg': { name: 'La Vie Studios', href: 'http://www.laviestudios.com/' },
  '/images/gay-couple-dance-floor.jpg': { name: 'Amarena Productions', href: 'https://amarenaproductions.com/' },
  '/images/heroes/dj-atomic-hero.jpg': leo,
  '/images/heroes/check-availability-hero.jpg': leo,
  '/images/blog/saman-alejandro-villa-toscana/06-cold-sparks-dance-floor-862.webp': gc,
  '/images/blog/saman-alejandro-villa-toscana/10-string-lights-dance-1128.webp': gc,
  '/images/home/ceremony.webp': gc,
  '/images/home/photo-booth.webp': { name: 'Romina Raggio Photography', href:'https://rominaraggio.com/' },
  '/images/blog/saman-alejandro-villa-toscana/04-dj-setup-monogram-748.webp': gc,
  '/images/blog/saman-alejandro-villa-toscana/00-hero-first-dance-clouds-853.jpg': gc,
  '/images/blog/zianny-dominic-villa-toscana/00-hero-first-dance-clouds-774.jpg': { name: 'Mandy Rose Photography', href: 'https://mandyrosephotography.com' },
  '/images/blog/zianny-dominic-villa-toscana/07-first-dance-clouds-wide-765.webp': { name: 'Mandy Rose Photography', href: 'https://mandyrosephotography.com' },
  '/images/blog/zianny-dominic-villa-toscana/09-magenta-lighting-878.webp': { name: 'Mandy Rose Photography', href: 'https://mandyrosephotography.com' },
};

export function creditFor(src?: string): Credit | undefined {
  if (!src) return undefined;
  if (src.startsWith('/images/blog/saman-alejandro-villa-toscana/')) return gc;
  if (src.startsWith('/images/blog/zianny-dominic-villa-toscana/')) return imageCredits['/images/blog/zianny-dominic-villa-toscana/00-hero-first-dance-clouds-774.jpg'];
  return imageCredits[src] ?? imageCredits[src.replace(/(-1280)?\.webp$/, '.jpg')];
}
