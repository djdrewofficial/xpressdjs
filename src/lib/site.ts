/**
 * Canonical public business facts used across the site.
 * Keep these aligned with LocalBusiness schema in Base.astro and Footer.
 */
export const site = {
  name: 'Xpress Entertainment',
  legalName: 'Xpress Entertainment Corp.',
  alternateName: 'Xpress DJs',
  slogan: 'The Ultimate Wedding Experience',
  phoneDisplay: '954·833·1196',
  phoneTel: '9548331196',
  email: 'events@xpressdjs.com',
  foundingYear: 2016,
  serviceAreaShort: 'Miami · Fort Lauderdale · Palm Beach',
  serviceAreaLong: 'Serving Miami-Dade, Broward & Palm Beach',
  award: "WeddingWire Best of Weddings",
  services: [
    { label: 'Wedding DJs', href: '/services/djs' },
    { label: 'Master of Ceremonies', href: '/services/djs' },
    { label: 'Photo Booths', href: '/south-florida-photo-booth-rental' },
    { label: 'Cold Sparks', href: '/epic-extras-1/cold-sparks' },
    { label: 'Dancing on the Clouds', href: '/epic-extras-1/dancing-on-the-clouds' },
    { label: 'Uplighting', href: '/epic-extras-1/lighting' },
  ],
  links: {
    home: '/',
    about: '/about-xpress-entertainment',
    links: '/links',
    guestbook: '/reviews',
    contact: '/check-availability',
    pricing: '/pricing',
    experience: '/the-experience',
    services: '/services',
  },
} as const;
