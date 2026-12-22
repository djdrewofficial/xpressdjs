// Central photographer-credit lookup, keyed by image path. Lets any page
// (blog hero, blog cards, etc.) show the right credit for a reused photo.
export interface Credit { name: string; href?: string; }

export const imageCredits: Record<string, Credit> = {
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
  '/images/heroes/dj-atomic-hero.jpg': { name: 'Leo Photographer', href: 'https://leophotographer.com' },
  '/images/heroes/check-availability-hero.jpg': { name: 'Leo Photographer', href: 'https://leophotographer.com' },
  '/images/blog/saman-alejandro-villa-toscana/06-cold-sparks-dance-floor-862.webp': { name: 'GC Media Miami', href: 'https://www.gcmediamiami.com' },
  '/images/blog/saman-alejandro-villa-toscana/10-string-lights-dance-1128.webp': { name: 'GC Media Miami', href: 'https://www.gcmediamiami.com' },
  '/images/home/ceremony.webp': { name: 'GC Media Miami', href: 'https://www.gcmediamiami.com' },
  '/images/blog/saman-alejandro-villa-toscana/04-dj-setup-monogram-748.webp': { name: 'GC Media Miami', href: 'https://www.gcmediamiami.com' },
  '/images/blog/saman-alejandro-villa-toscana/00-hero-first-dance-clouds-853.jpg': { name: 'GC Media Miami', href: 'https://www.gcmediamiami.com' },
  '/images/blog/zianny-dominic-villa-toscana/00-hero-first-dance-clouds-774.jpg': { name: 'Mandy Rose Photography', href: 'https://mandyrosephotography.com' },
  '/images/blog/zianny-dominic-villa-toscana/07-first-dance-clouds-wide-765.webp': { name: 'Mandy Rose Photography', href: 'https://mandyrosephotography.com' },
  '/images/blog/zianny-dominic-villa-toscana/09-magenta-lighting-878.webp': { name: 'Mandy Rose Photography', href: 'https://mandyrosephotography.com' },
};

export function creditFor(src?: string): Credit | undefined {
  if (!src) return undefined;
  return imageCredits[src];
}
