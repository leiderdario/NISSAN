import type { Lang } from "./lang";

export interface ContactRequest {
  name: string;
  phone: string;
  interest: string;
}

/** WhatsApp text for the contact form. */
export function buildContactMessage(consultant: string, r: ContactRequest, lang: Lang): string {
  const name = r.name.trim();
  const phone = r.phone.trim();
  return lang === "es"
    ? `Hola ${consultant}, soy ${name}. Mi teléfono: ${phone}. Estoy buscando: ${r.interest}.`
    : `Hi ${consultant}, I'm ${name}. My phone: ${phone}. I'm looking for: ${r.interest}.`;
}
