import {language, pictures as p, articles} from './editorial';

export function areas(url:URL) {
  const {t}=language(url);
  return {
    miami:{
      description:t('Watch DJ Atomic at Briza on the Bay and explore bilingual hosting with Drew Segura. Compare Miami wedding DJ rates and check your date.', 'Mira a DJ Atomic en Briza on the Bay y conoce a Drew Segura, DJ y MC bilingüe. Compara tarifas para bodas en Miami y consulta tu fecha.'),
      path:'/wedding-dj-miami', name:'Miami', hero:p.briza, photo:'/images/blog/anita-abia-briza/toast.webp',
      title:t('Miami wedding DJs','DJs para bodas en Miami'), line:t('A wedding on','Una boda frente a'),accent:t('the bay.','la bahía.'),
      intro:t('Anita and Abia walked down an aisle lined with flowers at Briza on the Bay. Later, with DJ Atomic on the decks, a circle opened up around the groom.','Anita y Abia recorrieron un pasillo lleno de flores en Briza on the Bay. Más tarde, con DJ Atomic en la cabina, se abrió un círculo alrededor del novio.'),
      label:'Miami-Dade · Briza on the Bay',
      heading:t('From the toast','Del brindis'),end:t('to the dance circle.','a la pista.'),
      text:t('Atomic likes to work the toasts into dinner service with your planner. Once the tables are clear, he can go from R&B into soca and Afrobeats without stopping the set to call another speaker.','Atomic coordina los brindis con tu planner durante la cena. Al retirar los platos puede pasar del R&B a la soca y los afrobeats sin interrumpir la mezcla para anunciar otro discurso.'),
      href:articles.briza,link:t('Read their wedding story','Lee su historia'),
      questions:[
        [t('Can we have announcements in two languages?','¿Pueden hacer anuncios en dos idiomas?'),t('Drew hosts in English and Spanish. Tell him which introductions need both languages and who’s giving the toasts.','Drew anima en español e inglés. Cuéntale qué presentaciones necesitan ambos idiomas y quién hará los brindis.')],
        [t('What changes for a garden wedding?','¿Qué cambia en una boda en jardín?'),t('Send both layouts. At Villa Toscana Miami we’ve set up on the lawn and inside the Nuvola Tent when rain changed the plan. Speaker positions and lighting depend on the space.','Envíanos ambos planos. En Villa Toscana Miami hemos montado en el jardín y también dentro de la carpa Nuvola por lluvia. La ubicación de los altavoces y las luces depende del espacio.')],
      ],
    },
    broward:{
      description:t('Plan sound for a Fort Lauderdale beach ceremony and music for your ballroom reception. Meet Drew Segura and DJ Atomic and compare wedding DJ rates.', 'Del sonido para la ceremonia en la playa a la música en el salón, planea tu boda en Fort Lauderdale con Xpress. Conoce a los DJs y compara tarifas.'),
      path:'/services/fort-lauderdale-wedding-dj',name:'Fort Lauderdale',hero:p.drew,photo:p.dj,
      title:t('Fort Lauderdale wedding DJs','DJs para bodas en Fort Lauderdale'),line:t('From the beach','De la playa'),accent:t('to the ballroom.','al salón.'),
      intro:t('At a Fort Lauderdale beach wedding, the person in the last row should hear the vows over the surf. Indoors, your DJ has a very different room to play. We plan for both.','En una boda en la playa de Fort Lauderdale, hasta la última fila debe escuchar los votos por encima de las olas. En el salón, la acústica cambia. Preparamos el sonido para ambos espacios.'),
      label:'Broward County · Pompano Beach',
      heading:t('Where Xpress','Aquí nació'),end:t('got its start.','Xpress.'),
      text:t('In 2016, Drew Segura set up his first office inside a Pompano Beach banquet hall. Today, the crew handles everything from getting speakers through a hotel service elevator to cueing your entrance while your DJ gets the room on its feet.','En 2016, Drew Segura instaló su primera oficina dentro de un salón de fiestas en Pompano Beach. Hoy el equipo se ocupa de subir los altavoces por el ascensor de servicio y coordinar tu entrada mientras el DJ pone de pie a los invitados.'),
      href:'/about-xpress-entertainment',link:t('Meet the crew','Conoce al equipo'),
      questions:[
        [t('What should I ask my beach venue?','¿Qué debo preguntarle al hotel?'),t('Confirm where amplified sound is allowed, where power is available and which covered space is on hold. Share the ceremony map with us so we can plan microphones and wind protection.','Confirma dónde permiten sonido amplificado, dónde hay electricidad y qué espacio cubierto tienen reservado. Envíanos el plano para planificar los micrófonos y la protección contra el viento.')],
        [t('Does my rate cover a second location?','¿Mi tarifa incluye otra ubicación?'),t('On-site ceremony pricing applies at the reception venue. For a separate beach ceremony, send both addresses so we can quote the extra setup and travel.','Las tarifas de ceremonia aplican en el mismo lugar que la recepción. Para una ceremonia en otra playa, envía ambas direcciones para cotizar el montaje y traslado adicionales.')],
      ],
    },
    palm:{
      description:t('See how live sax opened the dance floor at Eastpointe Country Club. Explore Palm Beach wedding DJs, lighting and live musicians with Xpress.', 'Mira cómo abrió la pista un saxofonista en Eastpointe Country Club. Descubre DJs para bodas en Palm Beach, iluminación y música en vivo con Xpress.'),
      path:'/palm-beach-wedding-dj',name:'Palm Beach',hero:'/images/eastpointe/dance.jpg',photo:'/images/eastpointe/sax.jpg',
      title:t('Palm Beach wedding DJs','DJs para bodas en Palm Beach'),line:t('From dinner','De la cena'),accent:t('to the dance floor.','a la pista.'),
      intro:t('Who’s the first person you want out of their seat? Tell Drew or Atomic the song they’ll come running for. The Xpress team works with your planner on the timing, the lighting and the sound in each room.','¿A quién quieren ver primero en la pista? Cuéntenle a Drew o a Atomic qué canción lo haría levantarse de la mesa. El equipo de Xpress coordina los tiempos, las luces y el sonido de cada salón con su wedding planner.'),
      label:'Eastpointe Country Club · Palm Beach Gardens',
      heading:t('Dinner ends.','Termina la cena.'),end:t('The sax walks in.','Entra el saxofón.'),
      text:t('At this Eastpointe wedding, the couple had a cue for opening the dance floor. As dinner wrapped up, the saxophonist would head straight into the crowd. Look how close the newlyweds are to the music. That’s the part to plan with your DJ. Where will you be standing? Which song will your friends recognize in the first two bars? Pick the part everyone sings and let your DJ and the musician work out who takes the melody.','En esta boda en Eastpointe, el saxofonista tenía una misión. En cuanto terminara la cena, entraría entre los invitados para abrir la pista. Miren lo cerca que están los novios del músico. Esa es la parte que vale la pena planear con su DJ. ¿Dónde van a estar ustedes? ¿Qué canción reconocerían sus amigos con solo oír los primeros compases? Elijan la parte que todos se saben y dejen que el DJ y el músico se pongan de acuerdo para darle paso a la melodía.'),
      href:'/epic-extras-1/live-musicians',link:t('Ask about live sax','Consulta por el saxofón en vivo'),
      questions:[
        [t('What do you need from our club?','¿Qué necesitan de nuestro club?'),t('Ask for the vendor entrance, setup window, insurance requirements and any limits on outdoor music. Send those with the event order, even if it’s a draft.','Pregunta por la entrada de proveedores, horario de montaje, requisitos de seguro y restricciones de música al aire libre. Envíanos esos datos junto con la orden del evento, aunque sea preliminar.')],
        [t('What if the terrace closes early?','¿Y si cierran la terraza temprano?'),t('Choose an indoor cocktail area with your venue and agree on a decision time. We can plan speaker placement for either layout before the crew arrives.','Elige con el lugar un espacio interior para el cóctel y acuerden a qué hora se decide. Podemos planificar el sonido para ambas opciones antes de llegar.')],
      ],
    },
    inclusive:{
      description:t('Plan an LGBTQ+ wedding in South Florida with Xpress. Choose how your DJ introduces you, hear live sets and check availability for your date.', 'Planeen su boda LGBTQ+ en el sur de Florida con Xpress. Elijan cómo quieren que los presenten, escuchen a los DJs y consulten su fecha.'),
      path:'/lgbtq-wedding-dj-south-florida',name:t('LGBTQ+ weddings','Bodas LGBTQ+'),hero:p.inclusive,photo:p.brides,
      title:t('LGBTQ+ wedding DJs in South Florida','DJs para bodas LGBTQ+ en el sur de Florida'),line:t('How should we','¿Cómo quieren'),accent:t('introduce you?','que les presentemos?'),
      intro:t('Two first names. One shared last name. Or the opening bars of the song you both love, with no announcement at all. You decide what the room hears when those doors open.','Dos nombres. Un apellido en común. O los primeros acordes de su canción favorita, sin decir una palabra. Ustedes deciden qué se escucha al abrir las puertas.'),
      label:t('On the mic','Al micrófono'),heading:t('The words','Las palabras'),end:t('are yours.','las eligen ustedes.'),
      text:t('Tell your DJ the names, pronouns and pronunciations to use for you and your wedding party. We’ll go over the introduction together. If you’re making announcements in English and Spanish, we’ll check both versions with you.','Compartan con su DJ los nombres, pronombres y pronunciaciones que prefieren para ustedes y su cortejo. Repasamos la presentación juntos. Si habrá anuncios en español e inglés, revisamos ambas versiones con ustedes.'),
      href:'/the-experience',link:t('Plan your wedding','Planeen su boda'),
      questions:[
        [t('Can we change the family dances?','¿Podemos cambiar los bailes familiares?'),t('Absolutely. Share a dance with chosen family, bring friends in halfway through, or go straight from your first dance into an open floor.','Claro. Pueden bailar con su familia elegida, invitar a sus amistades a mitad de canción o abrir la pista justo después de su primer baile.')],
        [t('Can we skip the wedding party introductions?','¿Podemos omitir la presentación del cortejo?'),t('Yes. Give your DJ the exact point in the track where you want to walk in. Your planner can line up the entrance with your photographer.','Sí. Indiquen al DJ en qué parte de la canción quieren entrar. Su planner puede coordinar el momento con el fotógrafo.')],
      ],
    },
    south:{
      description:t('Plan your wedding music from Miami to Palm Beach. Compare ceremony sound, bilingual hosting and reception coverage with Xpress Entertainment.', 'Planea la música de tu boda de Miami a Palm Beach con Xpress. Compara las opciones de sonido para la ceremonia, animación bilingüe y recepción.'),
      path:'/services/djs',name:t('South Florida','Sur de Florida'),hero:p.guests,photo:p.entrance,
      title:t('South Florida wedding DJ services','Servicios de DJ para bodas en el sur de Florida'),line:t('Two families.','Dos familias.'),accent:t('One dance floor.','Una pista.'),
      intro:t('From Miami to Palm Beach, the first question we ask about the music is who’s coming. The song that gets your cousins out of their seats might be the one your parents taught you.','De Miami a Palm Beach, lo primero que preguntamos al hablar de música es quién viene. La canción que pone a bailar a tus primos puede ser la que te enseñaron tus padres.'),
      label:t('Planning with your DJ','La música con tu DJ'),heading:t('Start with','Empieza con'),end:t('the family songs.','las canciones de casa.'),
      text:t('Send us the version you grew up with, the part everyone sings and the songs to leave out. In the Xpress DJs app you can save the exact tracks for the entrance and first dance, then give your DJ room to read the crowd.','Cuéntanos qué versión escuchabas en casa, qué parte cantan todos y qué canciones prefieres evitar. Guarda los temas exactos para la entrada y el primer baile en la app de Xpress DJs. Tu DJ irá leyendo al público en la pista.'),
      href:'/vibo',link:t('See the planning app','Ver la app'),
      questions:[
        [t('Can we request our DJ by name?','¿Podemos pedir un DJ específico?'),t('Yes. Choose Drew Segura or DJ Atomic on the inquiry form, or ask for a recommendation. We’ll check the date with the artist.','Sí. Elige a Drew Segura o DJ Atomic en el formulario o pide una recomendación. Confirmamos la fecha con el artista.')],
        [t('What’s included for the reception?','¿Qué incluye la recepción?'),t('Drew and Atomic each include one cocktail hour, four reception hours, up to 25 uplights and standard dance floor wash lights. Drew also includes one hour of ceremony sound at the same venue. Atomic offers it separately.','Drew y Atomic incluyen una hora de cóctel, cuatro de recepción, hasta 25 luces ambientales e iluminación wash para la pista. Drew también incluye una hora de sonido para la ceremonia en el mismo lugar. Con Atomic se cotiza aparte.')],
      ],
    },
  };
}
