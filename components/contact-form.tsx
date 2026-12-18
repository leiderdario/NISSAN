"use client";

import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildContactMessage } from "@/lib/contact-message";
import { useLang, useT, type Text } from "@/lib/lang";
import { SITE, whatsappUrl } from "@/lib/site";

// 16px keeps iOS from zooming in when a field gets focus.
const FIELD = "mt-1.5 w-full rounded-lg border border-text-muted bg-bg px-4 py-3 text-[16px]";
const INTERESTS: Text[] = [
  ["A new Nissan", "Un Nissan nuevo"],
  ["A pre-owned car", "Un auto seminuevo"],
  ["A value for my trade-in", "Valuar mi auto a cambio"],
];

export function ContactForm() {
  const lang = useLang();
  const t = useT();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const message = buildContactMessage(SITE.name, {
      name: String(data.get("name")),
      phone: String(data.get("phone")),
      interest: String(data.get("interest")),
    }, lang);
    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="text-sm font-semibold">
        {t("Name", "Nombre")}
        <input name="name" required maxLength={80} autoComplete="name" className={FIELD} />
      </label>
      <label className="text-sm font-semibold">
        {t("Phone number", "Número de teléfono")}
        <input name="phone" type="tel" required minLength={7} maxLength={20} autoComplete="tel" className={FIELD} />
      </label>
      <label className="text-sm font-semibold">
        {t("I'm looking for", "Estoy buscando")}
        <select name="interest" className={FIELD}>
          {INTERESTS.map((i) => (
            <option key={i[0]}>{t(...i)}</option>
          ))}
        </select>
      </label>
      <Button type="submit" variant="whatsapp" data-cursor="link" className="max-sm:px-4">
        <MessageCircle size={18} />
        {t("Send message on WhatsApp", "Enviar mensaje por WhatsApp")}
      </Button>
      <p className="text-[13px] text-text-muted">{t("WhatsApp opens with your message ready to send.", "WhatsApp se abre con tu mensaje listo para enviar.")}</p>
    </form>
  );
}
