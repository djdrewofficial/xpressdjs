import { language, pictures as p, articles } from './editorial';
import { weddingPricing,standardLighting } from './wedding-pricing';

export function production(url: URL) {
  const { t,locale } = language(url);
  const { services:s } = weddingPricing(locale);
  const route='/epic-extras-1/';
  return {
    sparks:{
      questions:[
        [t('What should we send our DJ?','¿Qué le mandamos al DJ?'),
          t('A link to the exact version of the song, the timestamp and what you’ll be doing then. If you’re planning a dip, tell us which way you’ll be facing so the photographer can line up the shot.','El enlace a la versión exacta de la canción, el minuto y el segundo, y el paso que harán. Si van a cerrar con una caída, cuéntennos hacia dónde mirarán para que el fotógrafo prepare el encuadre.')],
        [t('What if our first dance moves indoors?','¿Y si el primer baile pasa al salón?'),
          t('Ask the venue about both locations up front. If the permission only covers the lawn, put a lighting change on the indoor timeline and give your photographer the same music cue.','Consulten por los dos espacios desde el principio. Si solo autorizan las chispas en el jardín, anoten un cambio de luces en el programa del salón y avisen al fotógrafo en qué parte de la canción ocurrirá.')],
      ],
      path:route+'cold-sparks', name:t('Cold sparks','Chispas frías'), hero:'/images/cold-spark-machines.jpg', photo:p.sparks,
      title:t('Save it for','Justo al llegar'), accent:t('the chorus.','el coro.'),
      intro:t('Tell us which part of the song gives you chills. Your DJ and our production team time the sparks to that exact beat.','Dinos qué parte de la canción te pone la piel de gallina. Tu DJ y nuestro equipo sincronizan las chispas con ese momento.'),
      label:'Saman & Alejandro · Villa Toscana Miami', heading:t('A frame of light','Un marco de luz'), end:t('around you.','a su alrededor.'),
      text:t('Saman and Alejandro danced on the lawn with sparks on either side of them. We plan that sightline with your photographer and confirm where the machines can go with your venue.','Saman y Alejandro bailaron en el jardín con chispas a ambos lados. Coordinamos el encuadre con tu fotógrafo y la ubicación de las máquinas con el lugar.'),
      note:t('Get venue approval first. Indoor use depends on the room, local rules and any required permits. If sparks aren’t allowed, ask about a lighting cue on the same beat.','Primero necesitamos la autorización del lugar. El uso en interiores depende del salón, las normas y los permisos locales. Si no se permiten chispas, podemos marcar el mismo momento con luces.'),
      article:articles.first, rates:[s.sparks],next:['clouds','lighting','live'],
    },
    clouds:{
      questions:[
        [t('Should we walk in through the clouds?','¿Entramos entre las nubes?'),
          t('If you want to see the footwork at the start, save the fog for your first turn together. If you want the clouds in the opening photo, tell us where you’ll be standing when the music begins.','Si quieren lucir los pasos del inicio, reserven la niebla para la primera vuelta juntos. Si quieren nubes en la primera foto, dígannos dónde van a estar cuando empiece la música.')],
        [t('Can we combine clouds and cold sparks?','¿Podemos combinar nubes y chispas frías?'),
          t('Yes, if your venue approves both. Give each effect its own cue. You might start the clouds on the first verse and save the sparks for a lift at the chorus.','Sí, si el lugar autoriza ambos efectos. Elijan un momento para cada uno. Por ejemplo, pueden empezar con las nubes en la primera estrofa y dejar las chispas para una elevación en el coro.')],
      ],
      path:route+'dancing-on-the-clouds', name:t('Dancing on the Clouds','Bailando en las nubes'), hero:p.drapes, photo:p.first,
      title:t('A first dance','Un primer baile'), accent:t('in the clouds.','entre nubes.'),
      intro:t('As the song starts, a low layer of fog rolls out across the floor. Your DJ cues it as you take your first steps.','Al empezar la canción, una capa de niebla baja se desliza por la pista. Tu DJ da la señal con los primeros pasos.'),
      label:'Saman & Alejandro · Villa Toscana Miami',heading:t('The first notes of','Las primeras notas de'), end:'“Sweet Love.”',
      text:t('Drew played Burna Boy as the clouds reached their feet. GC Media Miami caught the two of them close up, with the lights behind them.','Drew puso el tema de Burna Boy mientras las nubes les llegaban a los pies. GC Media Miami captó el primer plano de la pareja a contraluz.'),
      note:t('The effect uses dry ice. Airflow, wind and ventilation affect where the fog travels. We’ll review the room, your venue’s rules and an indoor backup plan for outdoor dances.','Usamos hielo seco. El viento y la ventilación cambian la trayectoria de la niebla. Revisamos las condiciones y normas del lugar y una alternativa bajo techo si el baile es al aire libre.'),
      article:articles.first,rates:[s.clouds],next:['sparks','live','lighting'],
    },
    lighting:{
      questions:[
        [t('We like our venue’s chandeliers. Can we keep them on?','Nos gustan los candelabros. ¿Podemos dejarlos encendidos?'),
          t('Ask the venue who controls the dimmer and show us a photo of the room after dark. Pick the moments when you want to see the ceiling in your photos, especially during dinner and your first dance.','Pregunten quién controla la intensidad de las luces y mándennos una foto del salón de noche. Elijan en qué momentos quieren que se vea el techo en las fotos, sobre todo en la cena y el primer baile.')],
        [t('Is the fog in the first dance photo included?','¿La niebla del primer baile está incluida?'),
          t('Dancing on the Clouds is a separate effect. Ask us to check the room and airflow before adding it to your first dance.','Bailando en las nubes es un efecto adicional. Pídannos que revisemos el espacio y las corrientes de aire antes de añadirlo al primer baile.')],
      ],
      path:route+'lighting', name:t('Wedding lighting','Iluminación de bodas'),hero:p.lighting,
      title:t('One room,','Un salón,'),accent:t('all night.','toda la noche.'),
      intro:t('Warm light on the walls for dinner. A spotlight on your first dance. Moving beams above the crowd when the DJ opens the floor.','Luz cálida para la cena. Un reflector para su primer baile. Haces de luz en movimiento cuando el DJ abre la pista.'),
      label:'Zianny & Dominic · Villa Toscana Miami',heading:t('After the','Después del'),end:t('first dance.','primer baile.'),
      text:t('Follow the chandeliers in these three photos. Zianny and Dominic had their entire reception inside the Nuvola Tent. By the time Drew had everyone dancing, you could barely recognize the room.','Fíjate en los candelabros de estas tres fotos. Toda la recepción de Zianny y Dominic fue bajo la carpa Nuvola. Cuando Drew puso a bailar a los invitados, casi no se reconocía el salón.'),
      note:t('Drew and Atomic both include '+standardLighting.en+'. Uplights color the walls. Wash lights spread an even layer of color across the floor. To send moving beams over the crowd, add club lighting. The two overhead lasers and a projected monogram are each priced separately.','Drew y Atomic incluyen '+standardLighting.es+'. Las luces ambientales dan color a las paredes y las wash iluminan la pista de manera uniforme. Si quieres haces de luz en movimiento sobre los invitados, añade luces de discoteca. Los dos láseres elevados y el monograma proyectado se cotizan por separado.'),
      article:articles.rain, rates:[s.monogram,s.club,s.lasers],next:['hora','clouds','sparks'],
    },
    co2:{
      questions:[
        [t('When does the photographer need to be ready?','¿Cuándo debe estar listo el fotógrafo?'),
          t('A few bars before the drop. Send the track version and the timestamp to your DJ. Ask the photographer to get into position while everyone is still singing the build-up.','Unos compases antes de que entre el bajo. Mándenle al DJ la versión del tema y el segundo exacto. Pídanle al fotógrafo que se ubique mientras todos siguen cantando.')],
        [t('Can we surprise our friends?','¿Puede ser una sorpresa para los invitados?'),
          t('Keep it off the guest schedule, but include the cue on the planner’s copy. Your DJ, production crew, venue and photo team all need to know where and when the effect is planned.','Pueden dejarlo fuera del programa de los invitados. Inclúyanlo en el del organizador para que el DJ, el equipo de producción, el personal del lugar y el fotógrafo sepan cuándo y dónde será.')],
      ],
      path:route+'co2-cannon',name:t('CO₂ cannon','Cañón de CO₂'),hero:p.co2,photo:p.green,
      title:t('When the','Cuando cae'),accent:t('beat drops.','el ritmo.'),
      intro:t('A burst of white fog above the dance floor, right when everyone’s waiting for the drop. Pick the song with your DJ.','Una ráfaga de niebla blanca sobre la pista justo cuando todos esperan el golpe de bajo. Elige el tema con tu DJ.'),
      label:'Saman & Alejandro · Villa Toscana Miami',heading:t('Alejandro had','Alejandro tomó'),end:t('the cannon.','el cañón.'),
      text:t('With Saman beside him, Alejandro took the cannon on the lawn. The same floor that had been covered in low clouds was now lit up in green and purple.','Con Saman a su lado, Alejandro tomó el cañón en el jardín. La misma pista que antes estaba cubierta de nubes ahora brillaba en verde y morado.'),
      note:t('We’ll check ventilation, available space and venue permission before including a cannon in your plans.','Antes de incluir el cañón revisamos la ventilación, el espacio y la autorización del lugar.'),
      article:articles.first,rates:[s.co2],next:['hora','lighting','sparks'],
    },
    hora:{
      questions:[
        [t('Where does the show fit in the reception?','¿En qué momento de la fiesta encaja el show?'),
          t('Give the DJ time to build a full floor first. If you’re cutting the cake or taking a group portrait, finish those before the performers come in so everyone can stay for the full 45 minutes.','Denle tiempo al DJ para llenar la pista. Si van a cortar el pastel o a tomarse una foto de grupo, háganlo antes de la entrada de los artistas para que todos disfruten los 45 minutos.')],
        [t('What if the room has low chandeliers?','¿Y si hay candelabros bajos?'),
          t('Share a photo of the entrance and the lowest point over the dance floor. The crew will need the clearance along the entire route to check whether the stilt performance fits.','Envíen una foto de la entrada y del punto más bajo sobre la pista. El equipo necesita saber la altura disponible en todo el recorrido para confirmar si se puede hacer el show en zancos.')],
      ],
      path:route+'hora-loca',name:'Hora Loca',hero:p.floor,photo:p.dj,
      title:t('Make way for','Que empiece'),accent:t('Hora Loca.','la Hora Loca.'),
      intro:t('Two entertainers and an LED robot on stilts join the crowd for a 45-minute show. Your DJ sets up the entrance with a song everyone knows.','Dos animadores y un robot LED en zancos se unen a la pista por 45 minutos. Tu DJ prepara la entrada con un tema que todos conocen.'),
      label:t('Behind the decks','En la cabina'),heading:t('Who gives','¿Quién da'),end:t('the cue?','la señal?'),
      text:t('Your DJ can hear when the whole room is singing. That’s the moment to let the chorus run, give the performers their cue and bring them right through the crowd. Pick the song with your DJ and leave the entrance to our crew.','Tu DJ escucha cuándo todo el salón está cantando. Ahí deja que siga el coro y da la señal para que los artistas entren entre los invitados. Elige la canción con tu DJ y deja la entrada en manos de nuestro equipo.'),
      note:t('We check ceiling height and the entrance route with your venue. Leave time at the end for photos with the performers.','Revisamos la altura del techo y la ruta de entrada con el lugar. Reserva tiempo al final para las fotos con los artistas.'),
      article:'/djs',rates:[s.hora],next:['co2','live','lighting'],
    },
    live:{
      questions:[
        [t('Can the sax come in halfway through our song?','¿Puede entrar el saxo a mitad de la canción?'),
          t('Send the exact recording and mark the chorus or instrumental break you like. Your DJ and the player can check the arrangement together and decide where the sax comes in and where the vocal returns.','Envíen la grabación exacta y señalen el coro o la parte instrumental que les gusta. El DJ y el músico pueden revisar juntos el arreglo y decidir cuándo entra el saxo y cuándo vuelve la voz.')],
        [t('Can our cocktail violinist also play our ceremony?','¿Puede tocar el violinista del cóctel en la ceremonia?'),
          t('Ask for both time slots in your inquiry. The cocktail rate covers one hour. Include the ceremony location, the processional song and the time between the two sets so we can check availability and quote the additional music.','Pidan los dos horarios al consultar. La tarifa del cóctel cubre una hora. Incluyan el lugar de la ceremonia, la canción de entrada y el tiempo entre ambas actuaciones para revisar disponibilidad y cotizar la música adicional.')],
      ],
      path:route+'live-musicians',name:t('Live musicians','Músicos en vivo'),hero:p.live,photo:'/images/eastpointe/sax-set.jpg',
      title:t('The DJ drops it.','El DJ mezcla.'),accent:t('The sax takes it.','Entra el saxo.'),
      intro:t('Keep the bass line going and let a saxophonist take the melody straight into the crowd. Or start earlier with live violin as guests arrive for cocktails.','Mientras sigue el bajo, el saxofonista lleva la melodía hasta el centro de la pista. También puedes empezar con violín en vivo durante el cóctel.'),
      label:'Eastpointe Country Club · Palm Beach Gardens',heading:t('Who opens','¿Quién abre'),end:t('the floor?','la pista?'),
      text:t('At Eastpointe, Drew had the first dance covered with the couple’s own edit. They saved the sax for the end of dinner. By then, the musician could step right up to the newlyweds and play to the people gathered around them.', 'En Eastpointe, Drew tenía lista la edición que los novios le enviaron para el primer baile. Dejaron el saxo para el final de la cena. Así el músico podía acercarse a la pareja y tocar para todos los que la rodeaban.'),
      quoteBy:t('Gabriella S. · Zola','Gabriella S. · Zola · Traducción del inglés'),
      quote:t('“We also added on a saxophonist who played in conjunction with DJ Drew and it kept people on the dance floor all night.”','“También contratamos a un saxofonista que tocó junto a DJ Drew y mantuvo a todos en la pista toda la noche.”'),
      note:t('Want your guests to hear a song you love as they pick up their first drink? Give the violinist the melody. Want everyone dancing together? Pick a hook for the sax to play over the DJ’s beat. Send us the song and the part of the night you have in mind.','¿Quieren que suene su canción favorita mientras los invitados piden la primera copa? Dejen la melodía en manos del violinista. ¿Prefieren reunir a todos en la pista? Elijan un coro para que el saxofonista lo toque sobre la mezcla del DJ. Cuéntennos qué tema quieren y en qué momento.'),
      article:articles.eastpointe,rates:[s.violin],next:['lighting','clouds','hora'],
    },
    content:{
      questions:[
        [t('How do we work with our photographer and filmmaker?','¿Cómo nos coordinamos con foto y video?'),
          t('Share the same timeline with all three. During the vows, for example, your photo and video teams can cover the aisle while the creator looks for a parent’s reaction from the side.','Compartan el mismo programa con los tres equipos. Durante los votos, por ejemplo, foto y video pueden cubrir el pasillo mientras el creador graba la reacción de los papás desde un costado.')],
        [t('Can we wait to post until after the wedding?','¿Podemos esperar para publicar?'),
          t('Yes. Tell us who can approve a post and which moments you want delivered privately. If you’re saving your first look for a personal announcement, put that on the shot list.','Sí. Dinos quién puede aprobar una publicación y qué momentos prefieres recibir en privado. Si quieres reservar el primer encuentro para anunciarlo tú, déjalo anotado en la lista de tomas.')],
      ],
      path:'/wedding-content-creator',name:t('Wedding content creator','Creación de contenido para bodas'),hero:p.content,photo:p.entrance,
      title:t('What you missed','Lo que pasó'),accent:t('while dancing.','mientras bailabas.'),
      intro:t('Your friends rehearsing an entrance in the hallway. Your parents singing every word. A dedicated creator captures vertical clips for your Stories and Reels.','Tus amigos ensayando su entrada. Tus papás cantando a todo pulmón. Un creador dedicado captura videos verticales para tus Stories y Reels.'),
      label:t('Sample shot list · Grand entrance','Ejemplo de tomas · Entrada de los novios'),heading:t('Whose reaction','¿Qué reacción'),end:t('do you want to see?','quieres ver?'),
      text:t('Say it’s your college fight song. Before the doors open, point the camera at the table with your old roommates. Catch them recognizing the first notes. Turn back to the two of you as you walk in, then follow that table onto the floor. A name and a table number can change the whole clip.','Imaginen que entran con el himno de su universidad. Antes de que se abran las puertas, la cámara apunta a la mesa de sus compañeros. Graba sus caras al reconocer las primeras notas, gira hacia ustedes cuando entran y sigue a los amigos hasta la pista. Un nombre y un número de mesa cambian todo el video.'),
      note:t('Send the first and last moments you want covered, from getting ready to the last dance. Tell us if you want individual clips, an edited Reel or Stories that day. We’ll confirm hours, delivery times and pricing with you before booking. You decide what stays private.','Dinos desde qué momento quieres que grabemos y hasta cuándo. Puede ser desde los preparativos hasta el último baile. Elige entre clips individuales, un Reel editado o Stories ese día. Antes de reservar confirmamos las horas, los plazos de entrega y el precio. Tú decides qué se queda en privado.'),
      article:'#rates',rates:[],next:['live','sparks','clouds'],
    },
  };
}
