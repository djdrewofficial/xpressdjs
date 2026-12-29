// Shared by both pages and the API. Keep the previous wording for forms
// already open at rollout. Record the exact copy the visitor actually saw.
export const consentText = {
  en: "I agree to receive recurring texts from Xpress Entertainment about my inquiry, appointments, bookings and occasional offers. Messages may be automated. Consent is optional for booking. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help.",
  es: "Acepto recibir SMS de Xpress Entertainment sobre mi consulta, citas, reservas y ofertas ocasionales. Los mensajes pueden ser automáticos y recurrentes. El consentimiento es opcional para reservar. La frecuencia varía. Pueden aplicarse tarifas por mensajes y datos. Responde STOP para cancelar o HELP para pedir ayuda.",
};

const previous = {
  en: "I consent to receive SMS notifications from Xpress Entertainment regarding my inquiries, bookings, and promotional offers. Message and data rates may apply. I understand that I can opt out at any time by replying 'STOP' to any message.",
  es: "Doy mi consentimiento para recibir notificaciones por SMS de Xpress Entertainment sobre mis consultas, reservas y ofertas promocionales. Pueden aplicar tarifas de mensajes y datos. Entiendo que puedo cancelar en cualquier momento respondiendo 'STOP' a cualquier mensaje."
};

export function matchesConsentText(value, locale) {
  const lang = locale === "es" ? "es" : "en";
  return value === consentText[lang] || value === previous[lang];
}
