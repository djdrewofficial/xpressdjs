// Public form, pricing and lead processing share stable option IDs. Use
// English labels in the inquiry record regardless of the form language.
export function inquiryOptions(locale) {
  const t = (en, es) => locale === 'es' ? es : en;
  const booths = {
    any: t('Help me choose a booth', 'Ayúdame a elegir cabina'),
    lux: t('Lux Photo Booth', 'Cabina Lux'),
    glam: t('Glam Black & White Booth', 'Cabina Glam en blanco y negro'),
    roaming: t('Roaming Booth', 'Cabina móvil'),
    cocktail: t('Roaming Booth at cocktail hour', 'Cabina móvil para el cóctel'),
    keychain: t('Keychain Booth + station', 'Cabina con llaveros'),
    station: t('Keychain station add-on', 'Estación de llaveros adicional'),
    ai: t('AI Photo Booth', 'Cabina de fotos con IA'),
  };
  const services = {
    lighting: t('Wedding lighting', 'Iluminación de boda'),
    'cold-sparks': t('Cold sparks', 'Chispas frías'),
    'dancing-on-the-clouds': t('Dancing on the Clouds', 'Bailando en las Nubes'),
    'co2-cannon': t('CO₂ gun or cannon', 'Pistola o cañón de CO₂'),
    'hora-loca': 'Hora Loca',
    'live-musicians': t('Live musicians', 'Músicos en vivo'),
    sax: t('Live saxophone', 'Saxofón en vivo'),
    violin: t('Cocktail hour violinist', 'Violinista para el cóctel'),
    content: t('Wedding content creator', 'Creación de contenido para bodas'),
    av: t('AV rentals and production', 'Servicios audiovisuales'),
  };
  return { booths, services };
}
