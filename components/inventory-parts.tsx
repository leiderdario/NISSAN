// Small pieces shared by the new and used car lists.
import { ExternalLink, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { whatsappUrl } from "@/lib/site";

const CARD_BUTTON = "mt-3 h-auto min-h-11 w-full rounded-full border-text-muted bg-bg py-2 text-center text-[14px] normal-case tracking-normal whitespace-normal";

export function AskButton({ message, label }: { message: string; label: string }) {
  return (
    <Button asChild variant="line" size="sm" className={CARD_BUTTON}>
      <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" data-cursor="link">
        <MessageCircle size={16} />
        {label}
      </a>
    </Button>
  );
}

/** A link out to the dealership's own site, where prices live. */
export function DealerLink({ href, label, className = CARD_BUTTON }: { href: string; label: string; className?: string }) {
  return (
    <Button asChild variant="line" size="sm" className={className}>
      <a href={href} target="_blank" rel="noopener noreferrer" data-cursor="link">
        <ExternalLink size={16} />
        {label}
      </a>
    </Button>
  );
}

export const SECTION_LINK = "mx-auto mt-10 flex h-auto min-h-12 w-fit max-w-full rounded-full px-7 py-2 text-center whitespace-normal";

export function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children: string }) {
  return (
    <header className="mb-8">
      <p className="font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-accent">{eyebrow}</p>
      <h2 className="mt-3 text-[clamp(34px,4.4vw,56px)] leading-[1.05]">{title}</h2>
      <p className="mt-4 max-w-[560px] text-[16px] leading-relaxed text-text-muted">{children}</p>
    </header>
  );
}
