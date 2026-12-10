// Small pieces shared by the new and used car lists.
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FINANCING } from "@/config/consultant";
import { whatsappUrl } from "@/lib/site";

export const PAYMENT_NOTE = `*Estimated payment with ${FINANCING.downPaymentPct}% down, ${FINANCING.apr}% APR for ${FINANCING.months} months, before taxes and fees. This is only an estimate, not an offer; subject to credit approval.`;

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export function AskButton({ message, label = "Ask about this one" }: { message: string; label?: string }) {
  return (
    <Button asChild variant="line" size="sm" className="mt-4 min-h-11 w-full rounded-full border-text-muted bg-bg text-[14px] normal-case tracking-normal">
      <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" data-cursor="link">
        <MessageCircle size={16} />
        {label}
      </a>
    </Button>
  );
}

export function Disclaimer({ children }: { children: string }) {
  return <p className="mt-6 text-[13px] leading-relaxed text-text-muted">{children}</p>;
}

export function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children: string }) {
  return (
    <header className="mb-8">
      <p className="font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-accent">{eyebrow}</p>
      <h2 className="mt-3 text-[clamp(34px,4.4vw,56px)] leading-[1.05]">{title}</h2>
      <p className="mt-4 max-w-[560px] text-[16px] leading-relaxed text-text-muted">{children}</p>
    </header>
  );
}
