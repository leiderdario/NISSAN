"use client";

import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildContactMessage } from "@/lib/contact-message";
import { SITE, whatsappUrl } from "@/lib/site";

// 16px keeps iOS from zooming in when a field gets focus.
const FIELD = "mt-1.5 w-full rounded-lg border border-text-muted bg-bg px-4 py-3 text-[16px]";
const CHECK = "flex min-h-11 items-center gap-3 text-[15px]";
const INTERESTS = ["A new car", "A used car", "Not sure yet"];

export function ContactForm() {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const message = buildContactMessage(SITE.name, {
      name: String(data.get("name")),
      phone: String(data.get("phone")),
      interest: String(data.get("interest")),
      tradeIn: data.has("tradeIn"),
      preApproval: data.has("preApproval"),
    });
    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="text-sm font-semibold">
        Name
        <input name="name" required maxLength={80} autoComplete="name" className={FIELD} />
      </label>
      <label className="text-sm font-semibold">
        Phone
        <input name="phone" type="tel" required minLength={7} maxLength={20} autoComplete="tel" className={FIELD} />
      </label>
      <label className="text-sm font-semibold">
        I'm interested in
        <select name="interest" className={FIELD}>
          {INTERESTS.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
      </label>
      <label className={CHECK}>
        <input type="checkbox" name="tradeIn" className="h-5 w-5 accent-accent" />
        I have a car to trade in
      </label>
      <label className={CHECK}>
        <input type="checkbox" name="preApproval" className="h-5 w-5 accent-accent" />
        I want to get pre-approved
      </label>
      <Button type="submit" variant="whatsapp" data-cursor="link">
        <MessageCircle size={18} />
        Send via WhatsApp
      </Button>
      <p className="text-[13px] text-text-muted">WhatsApp opens with your message ready to send.</p>
    </form>
  );
}
