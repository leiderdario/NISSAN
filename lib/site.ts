import { CONSULTANT } from "@/config/consultant";
import type { Text } from "@/lib/lang";

// Personal data is edited in config/consultant.ts.
export const SITE = {
  name: CONSULTANT.name,
  whatsapp: CONSULTANT.whatsapp,
  dealer: "Downey Nissan",
  address: "7321 Firestone Blvd, Downey, CA 90241",
  newInventoryUrl: "https://www.downeynissan.com/new-vehicles/",
  usedInventoryUrl: "https://www.downeynissan.com/used-vehicles/",
};

export const ROLE: Text = ["Sales & Leasing Consultant", "Asesor de Ventas y Arrendamiento"];

// One label for every WhatsApp button on the site.
export const CTA: Text = ["Message me on WhatsApp", "Escríbeme por WhatsApp"];

export const HELLO: Text = [
  `Hi ${SITE.name}, I saw your page and I'm looking for information about a car.`,
  `Hola ${SITE.name}, vi tu página y busco información sobre un auto.`,
];

export const SMS_URL = `sms:+${SITE.whatsapp}`;

export function whatsappUrl(message: string) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}
