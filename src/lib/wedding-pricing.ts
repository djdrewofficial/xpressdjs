import type { Locale } from '../i18n/ui';
import { additionalArtists, exclusiveArtists } from './dj-lineup';

export const money = (price: number) => '$' + price.toLocaleString('en-US');
export const artistRate = (artist: { rate: string }) => Number(artist.rate.replaceAll(',', ''));
export const corporateRate = 1500;
export const ceremonyPrice = 250;
export const standardLighting = {
  en: 'uplighting around the room and wash lights for the dance floor',
  es: 'iluminación ambiental en el salón y luces wash para la pista de baile',
};
type FeaturedArtist = (typeof exclusiveArtists)[number];
export const rateWithCeremony = (artist: FeaturedArtist) =>
  artistRate(artist) + (artist.ceremonyIncluded ? 0 : ceremonyPrice);

export function ceremonyLabel(artist: FeaturedArtist, locale: Locale) {
  if (artist.ceremonyIncluded) return locale === 'es' ? 'Ceremonia incluida' : 'Ceremony included';
  return (locale === 'es' ? 'Ceremonia +' : 'Ceremony +') + money(ceremonyPrice);
}

interface Service {
  name: string;
  price: number;
  note: string;
  path?: string;
  minimum?: boolean;
}

// Keep the visible rates, real wedding estimates and offer markup in sync.
export function weddingPricing(locale: Locale) {
  const t = (en: string, es: string) => locale === 'es' ? es : en;
  const lighting = '/epic-extras-1/lighting';
  const photoBooth = '/south-florida-photo-booth-rental';
  const services = {
    ceremony: {
      name: t('Ceremony sound add-on', 'Sonido adicional para la ceremonia'), price: ceremonyPrice,
      note: t('30 minutes of prelude music, ceremony cues, speakers and an officiant mic.', '30 minutos de música antes de la ceremonia, música para las entradas y la salida, altavoces y micrófono para el oficiante.'),
    },
    violin: {
      name: t('Cocktail hour violinist', 'Violinista para el cóctel'), price: 575,
      note: t('One hour of live violin. Ask us about sax or violin for the ceremony or dinner.', 'Una hora de violín en vivo. Pregúntanos por saxofón o violín para la ceremonia o la cena.'),
    },
    hora: {
      name: 'Hora Loca', price: 1650,
      note: t('A 45-minute show with two entertainers, an LED robot on stilts and photos at the end.', '45 minutos de show con dos animadores, un robot LED en zancos y fotos al final.'),
    },
    clouds: {
      name: t('Dancing on the Clouds', 'Bailando en las Nubes'), price: 450, path: '/epic-extras-1/dancing-on-the-clouds',
      note: t('One use, usually for your first dance.', 'Un uso, normalmente para el primer baile.'),
    },
    sparks: {
      name: t('Cold sparks', 'Chispas frías'), price: 450, path: '/epic-extras-1/cold-sparks',
      note: t('Two machines. Requires venue approval.', 'Dos máquinas. Requiere autorización del lugar.'),
    },
    co2: {
      name: t('CO₂ gun or cannon', 'Pistola o cañón de CO₂'), price: 375, path: '/epic-extras-1',
      note: t('Includes one tank.', 'Incluye un tanque.'),
    },
    uplights: {
      name: t('Uplighting rental', 'Alquiler de iluminación ambiental'), price: 450, path: lighting,
      note: t('Included with Drew and Atomic. This price applies when you rent uplights separately.', 'Incluida con Drew y Atomic. Este precio aplica si alquilas las luces por separado.'),
    },
    monogram: {
      name: t('Monogram projection', 'Proyección de monograma'), price: 375, path: lighting,
      note: t('Your initials, names, date or logo projected onto a wall or the floor.', 'Tus iniciales, nombres, fecha o logo en la pared o la pista.'),
    },
    club: {
      name: t('Club lighting', 'Luces estilo discoteca'), price: 750, path: lighting,
      note: t('A moving light show designed for your dance floor.', 'Un show de luces móviles diseñado para tu pista.'),
    },
    lasers: {
      name: t('Laser experience', 'Show de láser'), price: 750, path: '/epic-extras-1',
      note: t('Two overhead lasers timed to the music.', 'Dos láseres elevados al ritmo de la música.'),
    },
    lux: {
      name: t('Lux Photo Booth', 'Cabina Lux'), price: 875, path: photoBooth,
      note: t('Four hours with a Canon DSLR, attendant, backdrop, custom 2×6 or 4×6 prints and phone sharing.', 'Cuatro horas con cámara Canon DSLR, asistente, fondo, impresiones personalizadas de 2×6 o 4×6 y envío al celular.'),
    },
    glam: {
      name: t('Glam Black & White Booth', 'Cabina Glam en blanco y negro'), price: 1200, path: '/glam-booth',
      note: t('Four hours of black and white portraits with 4×6 prints and your monogram.', 'Cuatro horas de retratos en blanco y negro con impresiones de 4×6 y tu monograma.'),
    },
    roaming: {
      name: t('Roaming Booth', 'Cabina móvil'), price: 750, path: photoBooth,
      note: t('Four hours. An attendant takes photos and sends them by text or email.', 'Cuatro horas. Un asistente toma fotos y las envía por mensaje o correo electrónico.'),
    },
    cocktail: {
      name: t('Roaming Booth at cocktail hour', 'Cabina móvil para el cóctel'), price: 350, path: photoBooth,
      note: t('Mobile photos during cocktail hour only.', 'Fotos itinerantes solo durante el cóctel.'),
    },
    keychain: {
      name: t('Keychain Booth', 'Cabina de llaveros'), price: 1500, minimum: true, path: '/keychain-photo-booth-station',
      note: t('Four hours with 50 custom photo keychains.', 'Cuatro horas con 50 llaveros personalizados con foto.'),
    },
    ai: {
      name: t('AI Photo Booth', 'Cabina de fotos con IA'), price: 1500, minimum: true,
      note: t('Four hours of themed portraits made with AI.', 'Cuatro horas de retratos temáticos creados con IA.'),
    },
  } satisfies Record<string, Service>;

  const groups: { id: string; title: string; image: string; by: 'gc' | 'amarena' | 'romina'; items: Service[] }[] = [
    { id: 'music', title: t('Ceremony & live entertainment', 'Ceremonia y música en vivo'),
      image: 'ceremony', by: 'gc', items: [services.ceremony, services.violin, services.hora] },
    { id: 'effects', title: t('Lighting & effects', 'Iluminación y efectos'),
      image: 'lighting', by: 'amarena', items: [services.clouds, services.sparks, services.co2, services.uplights, services.monogram, services.club, services.lasers] },
    { id: 'booths', title: t('Photo booths', 'Cabinas de fotos'),
      image: 'photo-booth', by: 'romina', items: [services.lux, services.glam, services.roaming, services.cocktail, services.keychain, services.ai] },
  ];

  const drew = exclusiveArtists.find(artist => artist.id === 'drew')!;
  const atomic = exclusiveArtists.find(artist => artist.id === 'atomic')!;
  const examples = [
    {
      name: 'Saman & Alejandro', artist: drew,
      image: '/images/blog/saman-alejandro-villa-toscana/06-cold-sparks-dance-floor-862.webp',
      alt: t('Cold sparks around the newlyweds on the lawn at Villa Toscana', 'Los recién casados entre chispas frías en el jardín de Villa Toscana'),
      path: '/wedding-blog/saman-alejandro-villa-toscana-miami-wedding-dj',
      story: t('Drew played Burna Boy’s “Sweet Love” for their first dance on the lawn. Later, Alejandro fired the CO₂ cannon with Saman by his side.',
        'Drew puso “Sweet Love” de Burna Boy para el primer baile en el jardín. Más tarde, Alejandro disparó el cañón de CO₂ con Saman a su lado.'),
      items: [services.clouds, services.sparks, services.co2, services.club],
    },
    {
      name: 'Zianny & Dominic', artist: drew,
      image: '/images/blog/zianny-dominic-villa-toscana/00-hero-first-dance-clouds-774.jpg',
      alt: t('Zianny and Dominic dancing on clouds under the chandeliers', 'Zianny y Dominic bailando entre nubes bajo los candelabros'),
      path: '/wedding-blog/zianny-dominic-rainy-day-villa-toscana-wedding',
      story: t('Rain moved the party into the Nuvola Tent. Zianny and Dominic danced on clouds under the chandeliers. Then green and blue lasers swept over the dance floor.',
        'La lluvia llevó la fiesta a la carpa Nuvola. Zianny y Dominic bailaron entre nubes bajo los candelabros. Después, los láseres verdes y azules cruzaron la pista.'),
      items: [services.clouds, services.club, services.lasers, services.lux],
    },
  ];
  const minimum = Math.min(...[...exclusiveArtists, ...additionalArtists].map(artistRate));
  const faqs = [
    {
      id: 'faq-cost', q: t('What sets each DJ’s rate?', '¿Cómo se determina la tarifa de cada DJ?'),
      a: t(`Each artist sets a starting rate based on experience and demand. Wedding rates start at ${money(minimum)}. Your artist, hours and production choices determine your quote.`,
        `Cada artista fija su tarifa según su experiencia y la demanda. Las tarifas de boda empiezan en ${money(minimum)}. La cotización depende del DJ, el horario y la producción que elijas.`),
    },
    {
      id: 'faq-ceremony', q: t('What if we need ceremony sound?', '¿Y si necesitamos sonido para la ceremonia?'),
      a: t(`Drew’s ${money(artistRate(drew))} starting rate includes ceremony sound. For Atomic, adding ceremony sound costs ${money(ceremonyPrice)} and brings his starting rate to ${money(rateWithCeremony(atomic))}. Both cover 30 minutes of prelude music, ceremony cues, speakers and a mic for your officiant.`,
        `Drew incluye el sonido de la ceremonia en su tarifa inicial de ${money(artistRate(drew))}. Con Atomic, puedes agregarlo por ${money(ceremonyPrice)}, lo que lleva su tarifa inicial a ${money(rateWithCeremony(atomic))}. En ambos casos, cubrimos 30 minutos de música previa, la música de la ceremonia, los altavoces y el micrófono del oficiante.`),
    },
    {
      id: 'faq-bilingual', q: t('Who can host in English and Spanish?', '¿Quién puede animar en español e inglés?'),
      a: t('Drew hosts in both languages. DJ Phil also hosts in Portuguese. Tell us which parts of the night you want to hear in each language.', 'Drew anima en ambos idiomas. DJ Phil también habla portugués. Cuéntanos en qué idioma quieres cada anuncio.'),
    },
    {
      id: 'faq-lighting', q: t('Which lights are included?', '¿Qué iluminación incluye la tarifa?'),
      a: t(`Drew and Atomic both include ${standardLighting.en}. If you want moving lights timed to the music, you can add club lighting for ${money(services.club.price)}.`,
        `Las tarifas de Drew y Atomic incluyen ${standardLighting.es}. Si quieres luces móviles al ritmo de la música, puedes agregar el show de luces por ${money(services.club.price)}.`),
    },
    {
      id: 'faq-booth', q: t('Can we book a booth with our DJ?', '¿Podemos reservar una cabina con el DJ?'),
      a: t(`Yes. Your DJ and photo booth go on one agreement. The Lux booth includes an attendant and instant prints for ${money(services.lux.price)} for four hours.`,
        `Sí. El DJ y la cabina van en un solo contrato. La cabina Lux incluye un asistente e impresiones al instante por ${money(services.lux.price)} por cuatro horas.`),
    },
    {
      id: 'faq-corporate', q: t('What about corporate events?', '¿Cuánto cuesta un evento corporativo?'),
      a: t(`Corporate events start at ${money(corporateRate)}. We quote each company party, gala or brand event individually based on the venue, hours and production.`,
        `Los eventos corporativos empiezan en ${money(corporateRate)}. Cotizamos cada fiesta de empresa, gala o evento de marca según el lugar, el horario y la producción.`),
    },
    {
      id: 'faq-book', q: t('How do we book our DJ?', '¿Cómo reservamos a nuestro DJ?'),
      a: t('Send your date, venue and preferred DJ. We’ll check the artist’s calendar, talk through your plans and send one agreement naming your DJ and listing each service and the total.', 'Envíanos la fecha, el lugar y tu DJ preferido. Confirmamos su disponibilidad, repasamos tus planes y te enviamos un contrato con el nombre del artista, los servicios y el total.'),
    },
  ];
  const offer = (name: string, price: number, minimum = false) => ({
    '@type': 'Offer', name,
    ...(minimum ? { priceSpecification: { '@type': 'PriceSpecification', minPrice: price, priceCurrency: 'USD' } } : { price, priceCurrency: 'USD' }),
  });
  const offers = [
    ...exclusiveArtists.map(artist => ({
      ...offer(artist.name, artistRate(artist), true), description: ceremonyLabel(artist, locale) + '. ' +
        t(`Includes ${standardLighting.en}.`, `Incluye ${standardLighting.es}.`),
    })),
    ...additionalArtists.map(artist => offer(artist.name, artistRate(artist), true)),
    ...groups.flatMap(g => g.items.map(item => offer(item.name, item.price, item.minimum))),
    offer(t('Corporate event DJ', 'DJ para evento corporativo'), corporateRate, true),
  ];
  return { groups, examples, faqs, offers, ceremony: services.ceremony };
}
