import {getLocale, localize} from '../i18n/ui';

export function language(url:URL) {
  const locale = getLocale(url);
  const es = locale === 'es';
  const t = (english:string,spanish:string) => es ? spanish : english;
  const L = (path:string) => localize(path,locale);
  return { locale, es, t, L };
}
const sa = '/images/blog/saman-alejandro-villa-toscana/';
const zd = '/images/blog/zianny-dominic-villa-toscana/';
export const pictures = {
  house:'/images/heroes/about-hero-1280.webp', dj:'/images/dj-drew-djing.jpg',
  drew:'/images/heroes/dj-drew-hero-1280.webp', atomic:'/images/heroes/dj-atomic-hero-1280.webp',
  club:'/images/club-style-light-show.jpg', live:'/images/sax-live-dance-floor.jpg',
  tables:zd+'06-tablescape-553.webp', tent:zd+'05-tent-zd-floor-583.webp',
  rain:zd+'01-umbrellas-gazebo-309.webp', lasers:zd+'09-magenta-lighting-878.webp',
  setup:sa+'04-dj-setup-monogram-748.webp', first:sa+'05-first-dance-clouds-close-858.webp',
  sparks:sa+'06-cold-sparks-dance-floor-862.webp', co2:sa+'07-co2-cannon-1199.webp',
  villa:sa+'03-mansion-lawn-744.webp', ceremony:sa+'02-gazebo-ceremony-459.webp',
  green:sa+'09-green-lighting-1242.webp', dancing:sa+'10-string-lights-dance-1128.webp',
  clouds:zd+'07-first-dance-clouds-wide-765.webp', drapes:zd+'00-hero-first-dance-clouds-774.jpg',
  guests:'/images/heroes/services-hero-1280.webp', floor:'/images/vibing-on-the-dance-floor.jpg',
  brunch:'/images/blog/anita-abia-briza/reception.webp', aisle:'/images/blog/anita-abia-briza/aisle.webp',
  briza:'/images/blog/anita-abia-briza/recessional.webp', crowd:'/images/blog/anita-abia-briza/dance.webp',
  inclusive:'/images/lgbtq-first-dance-clouds-cold-sparks-1280.webp',
  brides:'/images/lesbian-couple-first-dance.jpg', lighting:'/images/heroes/lighting-hero-1280.webp',
  content:'/images/heroes/content-creator-hero-1280.webp', entrance:'/images/couple-grand-entrance.jpg',
};
export const articles = {
  eastpointe:'/wedding-blog/eastpointe-country-club-wedding-live-sax',
  rain:'/wedding-blog/zianny-dominic-rainy-day-villa-toscana-wedding',
  first:'/wedding-blog/saman-alejandro-villa-toscana-miami-wedding-dj',
  briza:'/wedding-blog/anita-abia-briza-on-the-bay',
};
