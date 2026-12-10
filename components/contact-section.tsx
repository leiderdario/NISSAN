import { MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { ChristmasTree, GiftTag, HolidayGreeting, SantaHat, SnowCap, Snowfall, StringLights } from "@/components/christmas";
import { ContactForm } from "@/components/contact-form";
import { CONSULTANT, HOURS } from "@/config/consultant";
import { SITE, whatsappUrl } from "@/lib/site";

const PLACE = encodeURIComponent(`${SITE.dealer}, ${SITE.address}`);
const MAP_URL = `https://www.google.com/maps?q=${PLACE}&output=embed`;
const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${PLACE}`;

const ACTIONS = [
  { label: "Get directions", detail: "Open in Google Maps", href: DIRECTIONS_URL, icon: Navigation, color: "bg-[#0b6b45] text-white" },
  { label: "Call me", detail: CONSULTANT.phone, href: `tel:${CONSULTANT.phone.replace(/[^\d+]/g, "")}`, icon: Phone, color: "bg-accent text-white" },
  { label: "WhatsApp", detail: "Message me now", href: whatsappUrl(), icon: MessageCircle, color: "bg-whatsapp text-text" },
];

export function ContactSection() {
  return (
    <section id="contact" className="relative overflow-x-clip scroll-mt-[var(--nav-h)] bg-asphalt pb-20 pt-52 text-white">
      <Snowfall />
      <div className="wrap">
        <ArrivalSign />
        <HolidayGreeting />
        <h2 className="text-center text-[clamp(40px,6vw,76px)]">Contact me</h2>
        <p className="mt-2 text-center text-[17px] text-white/70">Stop by, give me a call or leave your details.</p>

        <div className="mt-8">
          <StringLights />
        </div>

        <div className="relative mt-6 grid gap-4 sm:grid-cols-3">
          <SantaHat className="-right-3 -top-7 rotate-[18deg]" />
          {ACTIONS.map(({ label, detail, href, icon: Icon, color }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("tel:") ? undefined : "_blank"}
              rel="noopener noreferrer"
              data-cursor="link"
              className={`flex items-center gap-4 rounded-xl px-6 py-5 shadow-[0_10px_26px_rgb(0_0_0/0.35)] transition-transform hover:-translate-y-1 ${color}`}
            >
              <Icon size={30} aria-hidden />
              <span>
                <span className="block font-display text-[26px] font-bold uppercase leading-none">{label}</span>
                <span className="mt-1 block text-[13px] font-semibold opacity-85">{detail}</span>
              </span>
            </a>
          ))}
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <div className="relative">
            <SantaHat className="-left-5 -top-8 w-[72px] -scale-x-100 rotate-[-24deg]" />
            <GiftTag className="-bottom-4 right-4 rotate-6 sm:bottom-auto sm:-top-5" />
            <div className="h-full overflow-hidden rounded-xl bg-bg text-text">
              <h3 className="bg-accent px-6 py-3.5 pl-12 text-[24px] text-white">Send me a message</h3>
              <div className="p-6">
                <ContactForm />
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <div className="relative">
              <SnowCap className="-top-3" />
              <HoursSign />
            </div>
            <div className="relative flex flex-1 flex-col">
              <SantaHat className="-right-4 -top-8 rotate-[22deg]" />
              <DealerMap />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A highway sign where the page's road ends: the little car parks right above it. */
function ArrivalSign() {
  return (
    <div className="relative mx-auto mb-12 flex max-w-[460px] flex-col items-center">
      <ChristmasTree className="absolute -left-32 bottom-0 hidden md:block" />
      <ChristmasTree className="absolute -right-32 bottom-0 hidden md:block" />
      <span data-road-end aria-hidden className="mb-9 block h-px" />
      <div className="relative w-full">
        <SnowCap className="-top-3.5" />
        <SantaHat className="-right-5 -top-9 rotate-[20deg]" />
        <div className="w-full rounded-xl border-[3px] border-white bg-[#0b6b45] p-1 shadow-[0_14px_34px_rgb(0_0_0/0.4)] outline outline-4 outline-[#0b6b45]">
          <div className="px-5 py-4 text-center font-display uppercase">
            <p className="text-[17px] font-semibold tracking-[0.18em]">You&apos;ve arrived</p>
            <p className="text-[40px] font-bold leading-none">{SITE.dealer}</p>
            <p className="mt-1 text-[16px] font-semibold tracking-wide">Let&apos;s get you the keys ↓</p>
          </div>
        </div>
      </div>
      {/* sign posts */}
      <div aria-hidden className="flex w-3/5 justify-between">
        <span className="h-7 w-2.5 bg-[#7d848c]" />
        <span className="h-7 w-2.5 bg-[#7d848c]" />
      </div>
    </div>
  );
}

/** Opening hours as a dealership lot sign. */
function HoursSign() {
  return (
    <div className="rounded-xl border-2 border-white/80 bg-asphalt-2 p-5 outline outline-4 outline-offset-0 outline-asphalt-2">
      <h3 className="text-center text-[26px] tracking-[0.1em] text-lane">Showroom hours</h3>
      <dl className="mt-3 divide-y divide-dashed divide-white/25 border-t-2 border-lane/70">
        {HOURS.map((h) => (
          <div key={h.days} className="flex justify-between gap-4 py-2.5 font-display text-[19px] font-semibold uppercase tracking-wide">
            <dt>{h.days}</dt>
            <dd>{h.time}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function DealerMap() {
  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-xl border-2 border-white/15 shadow-[0_16px_40px_rgb(0_0_0/0.4)]">
      <a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" data-cursor="link" className="flex items-center gap-3 bg-accent px-5 py-3.5 hover:bg-accent-hover">
        <MapPin size={28} aria-hidden className="shrink-0 fill-white text-accent" />
        <span>
          <span className="block font-display text-[23px] font-bold uppercase leading-none">{SITE.dealer}</span>
          <span className="mt-1 block text-[13px]">{SITE.address}</span>
        </span>
      </a>
      <iframe
        title={`Map to ${SITE.dealer}`}
        src={MAP_URL}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="min-h-[280px] w-full flex-1 bg-surface"
      />
    </div>
  );
}
