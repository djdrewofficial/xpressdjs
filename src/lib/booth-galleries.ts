import type { Locale } from '../i18n/ui';

// Booth outputs, in the same order as the original print files.
export function boothGalleries(locale: Locale) {
  const es = locale === 'es';
  function make(id:string, base:string, title:string, examples:string[][]) {
    const images = examples.map(([en,spanish],i) => ({
      src: '/images/galleries/'+base+'-'+String(i+1).padStart(2,'0')+'.jpg',
      alt: es ? spanish : en,
    }));
    return { id,title,images };
  }
  return {
    lux: make('lux-classics','lux-photo-booth',es ? 'Lux en color' : 'Lux in color',[
      ['Guests in sunglasses with a Jamaican flag','Invitados con gafas de sol y una bandera de Jamaica'],
      ['Two friends posing in dark dresses','Dos amigas posando con vestidos oscuros'],
      ['The wedding party gathered around the bride and groom','El cortejo rodea a los novios'],
      ['A group of friends leaning in for a photo','Amigos que se acercan a la cámara'],
      ['Two guests hugging in front of a geometric backdrop','Dos invitados se abrazan frente a un fondo geométrico'],
      ['Two guests smiling at the camera','Dos invitados sonríen a la cámara'],
      ['Four guests in shirts and ties','Cuatro invitados en camisa y corbata'],
      ['A kiss against a backdrop of white flowers','Un beso frente a una pared de flores blancas'],
      ['The newlyweds raising their arms and laughing','Los recién casados levantan los brazos y se ríen'],
      ['The newlyweds surrounded by friends','Los recién casados rodeados de amigos'],
    ]),
    glam: make('glam-bw','glam-photo-booth-bw',es ? 'Glam en blanco y negro' : 'Glam in black and white',[
      ['Two guests in sunglasses','Dos invitados con gafas de sol'],
      ['A group portrait of the wedding party','Retrato en grupo del cortejo'],
      ['A guest in a bow tie and his partner smiling','Un invitado de pajarita con su pareja'],
      ['Two guests laughing with drinks in hand','Dos invitados riéndose con sus copas'],
      ['A kiss on the cheek','Un beso en la mejilla'],
      ['A couple embracing in front of the camera','Una pareja abrazada frente a la cámara'],
      ['Two rows of guests posing together','Dos filas de invitados posando juntos'],
      ['The newlyweds against a marble backdrop','Los novios frente a un fondo de mármol'],
      ['A group of four in formal attire','Un grupo de cuatro vestidos de gala'],
      ['Friends pointing at the camera','Amigos señalando a la cámara'],
    ]),
    designs: make('customized-designs','custom-photo-booth-design',es ? 'Diseños personalizados' : 'Custom designs',[
      ['Sheila and Kevin’s three-photo layout','Diseño de tres fotos de Sheila y Kevin'],
      ['Two group photos with a wedding date','Dos fotos de grupo con la fecha de la boda'],
      ['Three photos against a black and gold backdrop','Tres fotos con fondo negro y dorado'],
      ['Friends posing in three frames','Amigos posando en tres tomas'],
      ['Lina and Mario’s cream and red border','Borde crema y rojo de Lina y Mario'],
      ['Triptych on a black background','Tríptico con fondo negro'],
      ['Two group photos in a botanical frame','Dos fotos de grupo en un marco de hojas'],
      ['A tropical design with a gold monogram','Diseño tropical con monograma dorado'],
      ['Jessica and Leo’s colorful props','Accesorios de colores de Jessica y Leo'],
      ['A single portrait with names below','Retrato con los nombres al pie'],
      ['Two portraits with a script signature','Dos retratos con firma en cursiva'],
      ['Group portraits with a handwritten caption','Retratos en grupo con texto manuscrito'],
      ['Newlyweds against a sequin backdrop','Novios frente a un fondo de lentejuelas'],
      ['Eric and Brooke’s three photos and date','Tres fotos y la fecha de Eric y Brooke'],
    ]),
    strips: make('classic-strips','classic-photo-booth-strip',es ? 'Tiras de fotos' : 'Classic strips',[
      ['Three group shots with a script monogram','Tres fotos de grupo con monograma'],
      ['Three poses with a wedding date','Tres poses con la fecha de la boda'],
      ['Friends filling each frame','Amigos llenando cada cuadro'],
      ['Four frames with a green floral border','Cuatro fotos con borde floral verde'],
      ['Four poses in front of white flowers','Cuatro poses frente a flores blancas'],
      ['Three friends with a peach-colored name panel','Tres amigas con un recuadro color durazno'],
      ['A strip with a black monogram','Tira con monograma negro'],
      ['Guests with props and a barcode design','Invitados con accesorios y un código de barras'],
      ['Four friends posing together','Cuatro amigas posando juntas'],
      ['The newlyweds in three frames','Los recién casados en tres tomas'],
    ]),
  };
}
