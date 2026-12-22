import { artistRate, ceremonyPrice, rateWithCeremony } from '../../lib/dj-choices.js';
import type { Locale } from '../i18n/ui';
import { additionalArtists, exclusiveArtists } from './dj-lineup';

export { artistRate, ceremonyPrice, rateWithCeremony };
export const money = (price: number) => '$' + price.toLocaleString('en-US');
export const standardLighting = {
  en: 'up to 25 uplights and wash lights for the dance floor',
  es: 'hasta 25 luces ambientales y luces wash para la pista de baile',
};
export type FeaturedArtist = (typeof exclusiveArtists)[number];

export function ceremonyLabel(artist: FeaturedArtist, locale: Locale) {
  if (artist.ceremonyIncluded) return locale === 'es' ? 'Ceremonia en el lugar incluida' : 'On-site ceremony included';
  return (locale === 'es' ? 'Ceremonia en el lugar +' : 'On-site ceremony +') + money(ceremonyPrice);
}

interface Service {
  name: string;
  price: number;
  note: string;
  path?: string;
  minimum?: boolean;
}

// Keep the visible rates and offer markup in sync.
export function weddingPricing(locale: Locale) {
  const t = (en: string, es: string) => locale === 'es' ? es : en;
  const lighting = '/epic-extras-1/lighting';
  const photoBooth = '/south-florida-photo-booth-rental';
  const services = {
    ceremony: {
      name: t('Ceremony sound (1 hour)', 'Sonido para la ceremonia (1 hora)'), price: ceremonyPrice,
      note: t('For ceremonies at your reception venue. We provide 30 minutes of prelude music, ceremony music, speakers and a mic for your officiant.', 'Para ceremonias en el mismo lugar que la recepción. Incluye 30 minutos de música previa, la música de la ceremonia, altavoces y un micrófono para el oficiante.'),
    },
    violin: {
      name: t('Cocktail hour violinist', 'Violinista para el cóctel'), price: 575, path: '/epic-extras-1/live-musicians',
      note: t('One hour of live violin. Ask us about sax or violin for the ceremony or dinner.', 'Una hora de violín en vivo. Pregúntanos por saxofón o violín para la ceremonia o la cena.'),
    },
    hora: {
      name: 'Hora Loca', price: 1650, path: '/epic-extras-1/hora-loca',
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
      name: t('CO₂ gun or cannon', 'Pistola o cañón de CO₂'), price: 375, path: '/epic-extras-1/co2-cannon',
      note: t('Includes one tank.', 'Incluye un tanque.'),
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
      name: t('Laser experience', 'Show de láser'), price: 750, path: lighting,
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
    station: {
      name: t('Keychain station add-on', 'Estación de llaveros adicional'), price: 795, minimum: true, path: '/keychain-photo-booth-station',
      note: t('Add assembly to a photo booth. We’ll confirm the quantity and final price in your quote.', 'Agrega el montaje de llaveros a una cabina. Confirmaremos la cantidad y el precio final en tu cotización.'),
    },
    ai: {
      name: t('AI Photo Booth', 'Cabina de fotos con IA'), price: 1500, minimum: true,
      note: t('Four hours of themed portraits made with AI.', 'Cuatro horas de retratos temáticos creados con IA.'),
    },
  } satisfies Record<string, Service>;

  const booths = {
    lux: services.lux, glam: services.glam, roaming: services.roaming,
    cocktail: services.cocktail, keychain: services.keychain, station: services.station, ai: services.ai,
  } satisfies Record<string, Service>;
  const groups: { id: string; title: string; image: string; by: 'gc' | 'amarena' | 'romina'; items: Service[] }[] = [
    { id: 'music', title: t('Ceremony & live entertainment', 'Ceremonia y música en vivo'),
      image: 'ceremony', by: 'gc', items: [services.ceremony, services.violin, services.hora] },
    { id: 'effects', title: t('Lighting & effects', 'Iluminación y efectos'),
      image: 'lighting', by: 'amarena', items: [services.clouds, services.sparks, services.co2, services.monogram, services.club, services.lasers] },
    { id: 'booths', title: t('Photo booths', 'Cabinas de fotos'),
      image: 'photo-booth', by: 'romina', items: Object.values(booths) },
  ];

  const drew = exclusiveArtists.find(artist => artist.id === 'drew')!;
  const atomic = exclusiveArtists.find(artist => artist.id === 'atomic')!;
  const minimum = Math.min(...[...exclusiveArtists, ...additionalArtists].map(artistRate));
  const faqs = [
    {
      id: 'faq-cost', q: t('What sets each DJ’s rate?', '¿Cómo se determina la tarifa de cada DJ?'),
      a: t(`Each artist sets a starting rate based on experience and demand. Wedding rates start at ${money(minimum)}. Your artist, hours and production choices determine your quote.`,
        `Cada artista fija su tarifa según su experiencia y la demanda. Las tarifas de boda empiezan en ${money(minimum)}. La cotización depende del DJ, el horario y la producción que elijas.`),
    },
    {
      id: 'faq-ceremony', q: t('What if we need ceremony sound?', '¿Y si necesitamos sonido para la ceremonia?'),
      a: t(`When your ceremony and reception are at the same venue, Drew’s ${money(artistRate(drew))} starting rate includes one hour of ceremony coverage. With Atomic, add ${money(ceremonyPrice)} for that hour, bringing his starting rate to ${money(rateWithCeremony(atomic))}. If you’re using two locations, send us both addresses so we can confirm coverage and pricing.`,
        `Si la ceremonia y la recepción son en el mismo lugar, la tarifa inicial de Drew de ${money(artistRate(drew))} incluye una hora de ceremonia. Con Atomic, esa hora cuesta ${money(ceremonyPrice)} adicionales y la tarifa empieza en ${money(rateWithCeremony(atomic))}. Si son en lugares distintos, envíanos las dos direcciones para confirmar la cobertura y el precio.`),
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
      id: 'faq-reserve', q: t('What secures our date?', '¿Cómo se reserva la fecha?'),
      a: t('An inquiry or a call leaves your date open. Your booking is confirmed once you sign the agreement and pay any required retainer. Review the payment schedule and cancellation terms in your agreement before signing.',
        'Una consulta o llamada no reserva la fecha. La reserva se confirma al firmar el contrato y pagar el anticipo requerido, si corresponde. Revisa el calendario de pagos y las condiciones de cancelación antes de firmar.'),
    },
    {
      id: 'faq-contingency', q: t('What if our DJ can’t perform or equipment fails?', '¿Qué pasa si el DJ no puede asistir o falla el equipo?'),
      a: t('Xpress has arrangements with alternate DJs and brings backup equipment, including microphones and cables. Ask us to walk you through the backup arrangements for your artist before you sign.',
        'Xpress cuenta con DJs de respaldo y lleva equipo de repuesto, incluidos micrófonos y cables. Antes de firmar, podemos explicarte el plan de respaldo para tu artista.'),
    },
    {
      id: 'faq-insurance', q: t('Can our venue request proof of insurance?', '¿Pueden enviar un certificado de seguro al lugar de la boda?'),
      a: t('Yes. Xpress carries liability insurance. Send us the venue’s insurance requirements and the name to put on the certificate.',
        'Sí. Xpress tiene seguro de responsabilidad civil. Envíanos los requisitos del lugar y el nombre que debe figurar en el certificado.'),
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
        t(`Includes one hour of cocktail music, four hours of reception coverage, ${standardLighting.en}. Ceremony coverage is one hour at the reception venue.`,
          `Incluye una hora de cóctel, cuatro horas de recepción, ${standardLighting.es}. La cobertura de ceremonia es de una hora en el lugar de la recepción.`),
    })),
    ...additionalArtists.map(artist => offer(artist.name, artistRate(artist), true)),
    ...groups.flatMap(g => g.items.map(item => offer(item.name, item.price, item.minimum))),
  ];
  return { groups, faqs, offers, booths, services, ceremony: services.ceremony };
}
