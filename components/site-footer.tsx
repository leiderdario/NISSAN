import Link from "next/link";
import { HOURS } from "@/config/consultant";
import { CTA, SITE, whatsappUrl } from "@/lib/site";

const LINKS = [
  { href: "/#new", label: "New Cars" },
  { href: "/#used", label: "Used Cars" },
  { href: "/#contact", label: "Contact" },
];

const HEADING = "mb-4 font-display text-[19px] uppercase tracking-[0.1em] text-lane";

export function SiteFooter() {
  return (
    <footer className="bg-[#151617] text-white [background-image:linear-gradient(rgb(18_19_20/0.82),rgb(18_19_20/0.94)),url(/textures/asphalt-color.jpg)] [background-size:auto,380px]">
      {/* The double yellow runs along the top edge, clear of every line of text. */}
      <div aria-hidden className="flex flex-col gap-1.5 pt-3">
        <span className="h-1.5 bg-lane" />
        <span className="h-1.5 bg-lane" />
      </div>
      <div className="wrap pb-24 pt-14 sm:pb-10">
        <div className="grid gap-10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <img src="/icon.svg" alt="" width={52} height={52} />
              <p className="font-serif text-[21px]">{SITE.brand}</p>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              {SITE.role} at {SITE.dealer}
              <br />
              {SITE.address}
            </p>
          </div>
          <div>
            <h2 className={HEADING}>Explore</h2>
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="mb-2.5 block text-[15px] text-white/80 hover:text-white hover:underline">
                {link.label}
              </Link>
            ))}
          </div>
          <div>
            <h2 className={HEADING}>Hours</h2>
            {HOURS.map((h) => (
              <p key={h.days} className="mb-2.5 text-[14px] text-white/80">
                {h.days}
                <br />
                <span className="text-white/55">{h.time}</span>
              </p>
            ))}
          </div>
          <div>
            <h2 className={HEADING}>Let&apos;s talk</h2>
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full bg-whatsapp px-5 py-3 text-[13px] font-bold uppercase tracking-wide text-text">
              {CTA}
            </a>
          </div>
        </div>
        <p className="max-w-[820px] border-t border-white/15 pt-6 text-[13px] leading-relaxed text-white/60">
          This is the personal page of a sales consultant at {SITE.dealer}, not an official Nissan website. Prices and
          availability were listed on {SITE.inventoryDate} and may change. Confirm the final price, taxes and fees with the
          dealership. Nissan and its model names are trademarks of Nissan.
        </p>
      </div>
    </footer>
  );
}
