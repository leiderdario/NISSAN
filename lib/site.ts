import { CONSULTANT } from "@/config/consultant";

// Personal data is edited in config/consultant.ts.
export const SITE = {
  name: CONSULTANT.name,
  // The site's own name in the header, footer and tab: a person who knows Nissans, not the brand itself.
  brand: "Your Nissan Insider",
  whatsapp: CONSULTANT.whatsapp,
  role: "Sales Consultant",
  dealer: "Downey Nissan",
  address: "7321 Firestone Blvd, Downey, CA 90241",
  inventoryDate: "December 9, 2026",
};

// One label for every WhatsApp button on the site.
export const CTA = "Message me on WhatsApp";

export function whatsappUrl(message = `Hi ${SITE.name}, I'm looking for a car.`) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}
