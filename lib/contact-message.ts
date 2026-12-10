export interface ContactRequest {
  name: string;
  phone: string;
  interest: string;
  tradeIn: boolean;
  preApproval: boolean;
}

/** WhatsApp text for the contact form. */
export function buildContactMessage(consultant: string, r: ContactRequest): string {
  return [
    `Hi ${consultant}, I'm ${r.name.trim()}.`,
    `My phone: ${r.phone.trim()}.`,
    `I'm interested in: ${r.interest}.`,
    r.tradeIn && "I have a car to trade in.",
    r.preApproval && "I want to get pre-approved.",
  ]
    .filter(Boolean)
    .join(" ");
}
