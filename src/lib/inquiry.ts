// CRM values stay in English in both languages.
export const consentText = {
  en: "I consent to receive SMS notifications from Xpress Entertainment regarding my inquiries, bookings, and promotional offers. Message and data rates may apply. I understand that I can opt out at any time by replying 'STOP' to any message.",
  es: "Doy mi consentimiento para recibir notificaciones por SMS de Xpress Entertainment sobre mis consultas, reservas y ofertas promocionales. Pueden aplicar tarifas de mensajes y datos. Entiendo que puedo cancelar en cualquier momento respondiendo 'STOP' a cualquier mensaje."
};

export const eventTypeOther = [
  ['Banquet','Banquete'],['Bar Mitzvah','Bar Mitzvá'],['Bat Mitzvah','Bat Mitzvá'],['Birthday Party','Fiesta de Cumpleaños'],
  ['Class Reunion','Reunión de Egresados'],['Community Celebration','Celebración Comunitaria'],
  ['Company Holiday Party','Fiesta Navideña de Empresa'],['Family Reunion','Reunión Familiar'],
  ['Graduation Celebration','Celebración de Graduación'],['Night Club / Bar Dance','Club Nocturno / Baile en Bar'],
  ['Private Party','Fiesta Privada'],['Quinceanera','Quinceañera'],['PA / Sound Reinforcement','PA / Refuerzo de Sonido'],
  ['School Dance','Baile Escolar'],['Sweet 16','Sweet 16'],['Wedding Anniversary','Aniversario de Bodas'],
  ['Other / Not Listed','Otro / No Listado'],
];
// Display labels can change without changing the HighLevel picklist values.
export const relations = [
  { value: "I'm A Bride!", en: "I’m a bride", es: "Soy la novia" },
  { value: "I'm a Groom!", en: "I’m a groom", es: "Soy el novio" },
  { value: "I'm a Family Member", en: "Family member", es: "Familiar" },
  { value: "I'm a Wedding Planner / Coordinator", en: "Planner / coordinator", es: "Organizador/a de bodas" },
  { value: "I'm getting married", en: "I’m getting married", es: "Me voy a casar" },
];

export const inquiryCopy = {
  en: {
    next: 'Continue',
    submit: 'Send inquiry',
    sending: 'Saving…',
    calendarTitle: 'Book your Xpress Entertainment video consultation',
    summary: 'Please check the highlighted field.',
    errors: {
      required: 'Please fill in this field.',
      invalid: 'Please check this field.',
      invalid_email: 'Enter a valid email address, like name@example.com.',
      invalid_phone: 'Enter a 10-digit US phone number, or an international number starting with +.',
      invalid_choice: 'Please choose one of the options.',
      invalid_date: 'Enter a valid event date.',
      past_date: "Your event date can't be in the past. Please pick an upcoming date.",
      date_too_far: 'Please pick a date within the next 5 years, or call/text us at 954-833-1196.',
      role_required: 'Please choose your role in the wedding.',
      invalid_guests: 'Enter an estimated guest count between 1 and 5,000.',
      notes_too_long: "Please shorten your notes. The combined request must fit within 2,000 characters.",
      too_long: "That's a bit long. Please shorten it.",
      consent_required_for_sms: 'To be contacted by text, check the SMS consent box, or choose "Email".',
    },
    codes: {
      antispam: 'Please complete the anti-spam check just above the buttons, then try again.',
      antispam_unavailable: "We couldn't run the anti-spam check. Your answers are still here. Please try again in a moment.",
      in_progress: 'Your inquiry is still being saved. Please wait a moment before trying again.',
      save_failed: "We couldn't confirm your inquiry just now. Your answers are still here. Please try again, or call/text us at 954-833-1196.",
      not_configured: "We couldn't save your inquiry just now. Please call or text us at 954-833-1196.",
      not_ready: "Online inquiries are temporarily unavailable. Your answers are still here. Please try again shortly, or call/text us at 954-833-1196.",
      network: 'Connection problem. Your answers are still here. Check your connection and try again, or call/text 954-833-1196.',
      bad_request: 'Something went wrong. Your answers are still here. Please try again or call/text 954-833-1196.',
      generic: 'Something went wrong. Your answers are still here. Please try again or call/text 954-833-1196.',
    },
  },
  es: {
    next: 'Continuar',
    submit: 'Enviar',
    sending: 'Guardando…',
    calendarTitle: 'Agenda tu consulta por video con Xpress Entertainment',
    summary: 'Revisa el campo marcado.',
    errors: {
      required: 'Por favor completa este campo.',
      invalid: 'Por favor revisa este campo.',
      invalid_email: 'Ingresa un correo electrónico válido, como nombre@ejemplo.com.',
      invalid_phone: 'Ingresa un número de EE. UU. de 10 dígitos, o un número internacional que empiece con +.',
      invalid_choice: 'Por favor elige una de las opciones.',
      invalid_date: 'Ingresa una fecha de evento válida.',
      past_date: 'La fecha del evento no puede estar en el pasado. Por favor elige una fecha próxima.',
      date_too_far: 'Por favor elige una fecha dentro de los próximos 5 años, o llámanos/escríbenos al 954-833-1196.',
      role_required: 'Elige tu relación con la boda.',
      invalid_guests: 'Ingresa un número estimado de invitados entre 1 y 5,000.',
      notes_too_long: 'Acorta tus notas. La solicitud completa admite hasta 2,000 caracteres.',
      too_long: 'Es un poco largo. Por favor acórtalo.',
      consent_required_for_sms: 'Para contactarte por texto, marca la casilla de consentimiento de SMS, o elige "Email".',
    },
    codes: {
      antispam: 'Por favor completa la verificación anti-spam justo arriba de los botones y presiona Enviar de nuevo.',
      antispam_unavailable: 'No pudimos hacer la verificación anti-spam. Tus respuestas siguen aquí. Presiona Enviar de nuevo en un momento.',
      in_progress: 'Tu solicitud todavía se está guardando. Espera un momento antes de intentarlo de nuevo.',
      save_failed: 'No pudimos confirmar tu solicitud en este momento. Tus respuestas siguen aquí. Presiona Enviar de nuevo, o llámanos/escríbenos al 954-833-1196.',
      not_configured: 'No pudimos guardar tu solicitud en este momento. Por favor llámanos o escríbenos al 954-833-1196.',
      not_ready: 'Las solicitudes en línea no están disponibles por el momento. Tus respuestas siguen aquí. Inténtalo de nuevo en un rato, o llámanos/escríbenos al 954-833-1196.',
      network: 'Problema de conexión. Tus respuestas siguen aquí. Revisa tu conexión y presiona Enviar de nuevo, o llámanos/escríbenos al 954-833-1196.',
      bad_request: 'Algo salió mal. Tus respuestas siguen aquí. Presiona Enviar de nuevo o llámanos/escríbenos al 954-833-1196.',
      generic: 'Algo salió mal. Tus respuestas siguen aquí. Presiona Enviar de nuevo o llámanos/escríbenos al 954-833-1196.',
    },
  },
};
