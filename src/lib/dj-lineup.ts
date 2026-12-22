import { getLocale, localize, toEnPath } from '../i18n/ui';
import { djChoices } from '../../lib/dj-choices.js';

// The wedding films and longer sets are the same performances as on the artist pages.
export const exclusiveArtists = [
  {
    id: 'drew', ...djChoices.drew, short: 'Drew', path: '/dj-drew-segura',
    venue: 'Vista Lago Ballroom', film: 'IfiDx2t5OZI', set: '8jkro4IHl2g',
    reviewer: 'Sara M.',
    en: {
      role: 'Founder · DJ & MC',
      alt: 'Drew Segura hosting a wedding reception',
      bio: 'Drew founded Xpress in 2016. He hosts in English and Spanish, slips from merengue into a 2000s anthem and knows exactly when to drop the volume so the room can take the chorus.',
      quote: 'He made us feel like the priority all night and kept the dance floor packed.',
      mix: 'Reggaeton, 2000s hip-hop & salsa',
    },
    es: {
      role: 'Fundador · DJ y MC',
      alt: 'Drew Segura al micrófono en una boda',
      bio: 'Drew fundó Xpress en 2016. Anima en español e inglés, pasa del merengue a un éxito de los 2000 y sabe justo cuándo bajar el volumen para que todos canten el coro.',
      quote: 'Nos hizo sentir como la prioridad toda la noche y mantuvo la pista llena.',
      mix: 'Reguetón, hip-hop de los 2000 y salsa',
    },
  },
  {
    id: 'atomic', ...djChoices.atomic, short: 'Atomic', path: '/djatomic',
    venue: 'Briza on the Bay', film: 'VZIEL4B_y4c', set: 'kH4JBmuWiHc',
    reviewer: 'Ralph D.',
    en: {
      role: 'International DJ & MC',
      alt: 'DJ Atomic mixing live behind the decks',
      bio: 'Originally from Saint Lucia, Atomic brings the bounce of soca to a mix of Afrobeats, hip-hop and reggaeton. He’s played more than 600 events, from international cruise ships to Miami waterfront weddings.',
      quote: 'DJ Atomic understood our taste in music, and set the vibe for the crowd to dance all night.',
      mix: 'R&B and throwbacks over dinner',
    },
    es: {
      role: 'DJ y MC internacional',
      alt: 'DJ Atomic mezclando en vivo',
      bio: 'Originario de Santa Lucía, Atomic lleva el ritmo de la soca a sus mezclas de afrobeats, hip-hop y reguetón. Ha tocado en más de 600 eventos, desde cruceros internacionales hasta bodas frente a la bahía de Miami.',
      quote: 'DJ Atomic entendió nuestros gustos musicales y creó el ambiente para que todos bailaran toda la noche.',
      mix: 'R&B y clásicos para la cena',
    },
  },
];

export const additionalArtists = [
  {
    id: 'naqeeb', ...djChoices.naqeeb, portrait: '/images/djs/naqeeb-mohamed-headshot.jpg',
    path: '/djnaqeeb',
    en: 'Soca, dancehall & chutney. DJ only, with a separate MC available.',
    es: 'Soca, dancehall y chutney. Solo DJ, con opción de contratar un MC aparte.',
  },
  {
    id: 'rere', ...djChoices.rere, portrait: '/images/djs/dj-rere-headshot.jpg',
    path: '/djrere',
    en: 'R&B and dembow, with a warm, relaxed touch on the mic.',
    es: 'R&B y dembow, con un estilo cálido y natural al micrófono.',
  },
  {
    id: 'phil', ...djChoices.phil, portrait: '/images/djs/dj-phil-headshot.jpg',
    path: '/djphil',
    en: 'Reggaeton and EDM. Hosts in English, Spanish and Portuguese.',
    es: 'Reguetón y electrónica. Anima en español, inglés y portugués.',
  },
];

export function inquiryFrom(url: URL) {
  const path = toEnPath(url.pathname);
  const dj = [...exclusiveArtists, ...additionalArtists].find(a => a.path === path);
  const form = localize('/check-availability', getLocale(url));
  if (path === '/corporate-events') return form + '?event=corporate';
  if (path === '/services/av-rentals') return form + '?event=corporate&service=av';
  if (path === '/south-florida-photo-booth-rental') return form + '?booth=any';
  if (path === '/wedding-content-creator') return form + '?service=content';
  if (path.startsWith('/epic-extras-1/')) return form + '?service=' + path.split('/').pop();
  if (path === '/glam-booth') return form + '?booth=glam';
  if (path === '/keychain-photo-booth-station') return form + '?booth=keychain';
  return form + (dj ? '?artist=' + dj.id : '');
}
