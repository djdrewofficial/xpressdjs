import { language, pictures as p, articles } from './editorial';
import { weddingPricing,standardLighting } from './wedding-pricing';

export function production(url: URL) {
  const { t,locale } = language(url);
  const { services:s } = weddingPricing(locale);
  const route='/epic-extras-1/';
  return {
    sparks:{
      path:route+'cold-sparks', name:t('Cold sparks','Chispas frías'), hero:'/images/cold-spark-machines.jpg', photo:p.sparks,
      title:t('Save it for','Justo al llegar'), accent:t('the chorus.','el coro.'),
      intro:t('Tell us which part of the song gives you chills. Your DJ and our production team time the sparks to that exact beat.','Dinos qué parte de la canción te pone la piel de gallina. Tu DJ y nuestro equipo sincronizan las chispas con ese momento.'),
      label:'Saman & Alejandro · Villa Toscana Miami', heading:t('A frame of light','Un marco de luz'), end:t('around you.','a su alrededor.'),
      text:t('Saman and Alejandro danced on the lawn with sparks on either side of them. We plan that sightline with your photographer and confirm where the machines can go with your venue.','Saman y Alejandro bailaron en el jardín con chispas a ambos lados. Coordinamos el encuadre con tu fotógrafo y la ubicación de las máquinas con el lugar.'),
      note:t('Get venue approval first. Indoor use depends on the room, local rules and any required permits. If sparks aren’t allowed, ask about a lighting cue on the same beat.','Primero necesitamos la autorización del lugar. El uso en interiores depende del salón, las normas y los permisos locales. Si no se permiten chispas, podemos marcar el mismo momento con luces.'),
      article:articles.first, rates:[s.sparks],next:['clouds','lighting','live'],
    },
    clouds:{
      path:route+'dancing-on-the-clouds', name:t('Dancing on the Clouds','Bailando en las nubes'), hero:p.drapes, photo:p.first,
      title:t('A first dance','Un primer baile'), accent:t('in the clouds.','entre nubes.'),
      intro:t('As the song starts, a low layer of fog rolls out across the floor. Your DJ cues it as you take your first steps.','Al empezar la canción, una capa de niebla baja se desliza por la pista. Tu DJ da la señal con los primeros pasos.'),
      label:'Saman & Alejandro · Villa Toscana Miami',heading:t('The first notes of','Las primeras notas de'), end:'“Sweet Love.”',
      text:t('Drew played Burna Boy as the clouds reached their feet. GC Media Miami caught the two of them close up, with the lights behind them.','Drew puso el tema de Burna Boy mientras las nubes les llegaban a los pies. GC Media Miami captó el primer plano de la pareja a contraluz.'),
      note:t('The effect uses dry ice. Airflow, wind and ventilation affect where the fog travels. We’ll review the room, your venue’s rules and an indoor backup plan for outdoor dances.','Usamos hielo seco. El viento y la ventilación cambian la trayectoria de la niebla. Revisamos las condiciones y normas del lugar y una alternativa bajo techo si el baile es al aire libre.'),
      article:articles.first,rates:[s.clouds],next:['sparks','live','lighting'],
    },
    lighting:{
      path:route+'lighting', name:t('Wedding lighting','Iluminación de bodas'),hero:p.lighting,photo:p.lasers,
      title:t('One room,','Un salón,'),accent:t('all night.','toda la noche.'),
      intro:t('Warm light on the walls for dinner. A spotlight on your first dance. Moving beams above the crowd when the DJ opens the floor.','Luz cálida para la cena. Un reflector para su primer baile. Haces de luz en movimiento cuando el DJ abre la pista.'),
      label:'Zianny & Dominic · Villa Toscana Miami',heading:t('After the','Después del'),end:t('first dance.','primer baile.'),
      text:t('The chandeliers stayed on for Zianny and Dominic’s first dance. Later, the team turned the tent magenta and sent beams of light above the crowd.','Los candelabros siguieron encendidos durante el primer baile de Zianny y Dominic. Después, el equipo tiñó la carpa de magenta y lanzó haces de luz sobre los invitados.'),
      note:t('Drew and Atomic both include '+standardLighting.en+'. A projected monogram, moving lights and overhead lasers are separate options.','Drew y Atomic incluyen '+standardLighting.es+'. El monograma proyectado, las luces móviles y los láseres son opcionales.'),
      article:articles.rain, rates:[s.monogram,s.club,s.lasers],next:['hora','clouds','sparks'],
    },
    co2:{
      path:route+'co2-cannon',name:t('CO₂ cannon','Cañón de CO₂'),hero:p.co2,photo:p.green,
      title:t('When the','Cuando cae'),accent:t('beat drops.','el ritmo.'),
      intro:t('A burst of white fog above the dance floor, right when everyone’s waiting for the drop. Pick the song with your DJ.','Una ráfaga de niebla blanca sobre la pista justo cuando todos esperan el golpe de bajo. Elige el tema con tu DJ.'),
      label:'Saman & Alejandro · Villa Toscana Miami',heading:t('Alejandro had','Alejandro tomó'),end:t('the cannon.','el cañón.'),
      text:t('With Saman beside him, Alejandro took the cannon on the lawn. The same floor that had been covered in low clouds was now lit up in green and purple.','Con Saman a su lado, Alejandro tomó el cañón en el jardín. La misma pista que antes estaba cubierta de nubes ahora brillaba en verde y morado.'),
      note:t('We’ll check ventilation, available space and venue permission before including a cannon in your plans.','Antes de incluir el cañón revisamos la ventilación, el espacio y la autorización del lugar.'),
      article:articles.first,rates:[s.co2],next:['hora','lighting','sparks'],
    },
    hora:{
      path:route+'hora-loca',name:'Hora Loca',hero:p.floor,photo:p.dj,
      title:t('Make way for','Que empiece'),accent:t('Hora Loca.','la Hora Loca.'),
      intro:t('Two entertainers and an LED robot on stilts join the crowd for a 45-minute show. Your DJ sets up the entrance with a song everyone knows.','Dos animadores y un robot LED en zancos se unen a la pista por 45 minutos. Tu DJ prepara la entrada con un tema que todos conocen.'),
      label:t('Behind the decks','En la cabina'),heading:t('Who gives','¿Quién da'),end:t('the cue?','la señal?'),
      text:t('Your DJ can hear when the whole room is singing. That’s the moment to let the chorus run, give the performers their cue and bring them right through the crowd. Pick the song with your DJ and leave the entrance to our crew.','Tu DJ escucha cuándo todo el salón está cantando. Ahí deja que siga el coro y da la señal para que los artistas entren entre los invitados. Elige la canción con tu DJ y deja la entrada en manos de nuestro equipo.'),
      note:t('We check ceiling height and the entrance route with your venue. Leave time at the end for photos with the performers.','Revisamos la altura del techo y la ruta de entrada con el lugar. Reserva tiempo al final para las fotos con los artistas.'),
      article:'/djs',rates:[s.hora],next:['co2','live','lighting'],
    },
    live:{
      path:route+'live-musicians',name:t('Live musicians','Músicos en vivo'),hero:p.live,photo:p.crowd,
      title:t('The DJ drops it.','El DJ mezcla.'),accent:t('The sax takes it.','Entra el saxo.'),
      intro:t('Keep the bass line going and let a saxophonist take the melody straight into the crowd. Or start earlier with live violin as guests arrive for cocktails.','Mientras sigue el bajo, el saxofonista lleva la melodía hasta el centro de la pista. También puedes empezar con violín en vivo durante el cóctel.'),
      label:t('Gabriella S. · Zola','Gabriella S. · Zola · Traducción del inglés'),heading:t('Right there','Ahí mismo,'),end:t('on the floor.','en la pista.'),
      text:t('“We also added on a saxophonist who played in conjunction with DJ Drew and it kept people on the dance floor all night.”','“También contratamos a un saxofonista que tocó junto a DJ Drew y mantuvo a todos en la pista toda la noche.”'),
      note:t('Tell us the song and the moment you have in mind. We can quote saxophone or violin for your ceremony, dinner or dance set separately.','Cuéntanos qué canción y qué momento tienes en mente. Cotizamos por separado el saxo o el violín para la ceremonia, la cena o la fiesta.'),
      article:'/reviews',rates:[s.violin],next:['lighting','clouds','hora'],
    },
    content:{
      path:'/wedding-content-creator',name:t('Wedding content creator','Creación de contenido para bodas'),hero:p.content,photo:p.crowd,
      title:t('What you missed','Lo que pasó'),accent:t('while dancing.','mientras bailabas.'),
      intro:t('Your friends rehearsing an entrance in the hallway. Your parents singing every word. A dedicated creator captures vertical clips for your Stories and Reels.','Tus amigos ensayando su entrada. Tus papás cantando a todo pulmón. Un creador dedicado captura videos verticales para tus Stories y Reels.'),
      label:t('Behind the scenes','Detrás de cámaras'),heading:t('Whose reaction','¿Qué reacción'),end:t('do you want to see?','quieres ver?'),
      text:t('Tell us who to look for and the moments you want to share. We’ll coordinate with your photo and video team so they have room for their shots.','Dinos a quién buscar y qué momentos quieres compartir. Nos coordinamos con tu equipo de foto y video para respetar sus encuadres.'),
      note:t('Ask about short clips, a recap edit or same-day Stories. We’ll agree on hours, delivery and what stays private before the wedding.','Pregunta por videos cortos, un resumen editado o Stories el mismo día. Antes de la boda acordamos horas, entrega y qué prefieres mantener en privado.'),
      article:articles.briza,rates:[],next:['live','sparks','clouds'],
    },
  };
}
