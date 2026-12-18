"use client";

import { Fragment } from "react";
import Link from "next/link";
import { HOURS } from "@/config/consultant";
import { GARAGE_CARS } from "@/data/garage";
import { useT, type Text } from "@/lib/lang";
import { CTA, HELLO, ROLE, SITE, whatsappUrl } from "@/lib/site";

const LINKS: { href: string; label: Text }[] = [
  { href: "/#new", label: ["New Cars", "Autos nuevos"] },
  { href: "/#used", label: ["Used Cars", "Seminuevos"] },
  { href: "/#contact", label: ["Contact", "Contacto"] },
];

const CREDITS_PHOTO = "https://commons.wikimedia.org/wiki/File:Eastern_Sierra_Nevada.jpg";
const HEADING = "mb-3 font-display text-[19px] uppercase tracking-[0.1em] text-lane";

export function SiteFooter() {
  const t = useT();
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
              <p className="font-serif text-[21px]">{SITE.name}</p>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              {t(...ROLE)} {t("at", "en")} {SITE.dealer}
              <br />
              {SITE.address}
            </p>
          </div>
          <div>
            <h2 className={HEADING}>{t("Explore", "Explorar")}</h2>
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="block py-2 text-[15px] text-white/80 hover:text-white hover:underline">
                {t(...link.label)}
              </Link>
            ))}
          </div>
          <div>
            <h2 className={HEADING}>{t("Hours", "Horario")}</h2>
            {HOURS.map((h) => (
              <p key={h.days[0]} className="mb-2.5 text-[14px] text-white/80">
                {t(...h.days)}
                <br />
                <span className="text-white/55">{h.time}</span>
              </p>
            ))}
          </div>
          <div>
            <h2 className={HEADING}>{t("Let's talk", "Hablemos")}</h2>
            <a href={whatsappUrl(t(...HELLO))} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full bg-whatsapp px-5 py-3 text-[13px] font-bold uppercase tracking-wide text-text">
              {t(...CTA)}
            </a>
          </div>
        </div>
        <p className="max-w-[820px] border-t border-white/15 pt-6 text-[13px] leading-relaxed text-white/60">
          {t(
            `This is the personal marketing page of ${SITE.name}, Sales & Leasing Consultant at ${SITE.dealer} (${SITE.address}). It is not an official website of Nissan North America or of ${SITE.dealer}. All vehicle prices, financing terms, official inventory availability and disclosures required by the State of California are provided exclusively through the official ${SITE.dealer} website and showroom. Nissan and its model names are registered trademarks of Nissan Motor Co., Ltd.`,
            `Esta es la página personal de marketing de ${SITE.name}, Asesor de Ventas y Arrendamiento en ${SITE.dealer} (${SITE.address}), y no es un sitio web oficial de Nissan North America ni de ${SITE.dealer}. Todos los precios de vehículos, términos de financiamiento, disponibilidad oficial de inventario y divulgaciones requeridas por el estado de California se proporcionan exclusivamente a través del sitio web oficial y la sala de exhibición de ${SITE.dealer}. Nissan y los nombres de sus modelos son marcas registradas de Nissan Motor Co., Ltd.`
          )}
        </p>
        {/* Credits required by the Attribution licenses of the hero's 3D models and photo. */}
        <p className="mt-4 max-w-[820px] text-[12px] leading-relaxed text-white/60">
          {t("3D models (adapted, CC BY 4.0):", "Modelos 3D (adaptados, CC BY 4.0):")}{" "}
          {GARAGE_CARS.map(({ name, credit }, i) => (
            <Fragment key={name}>
              {i > 0 && ", "}
              <a href={credit.url} target="_blank" rel="noopener noreferrer" className="underline">
                {credit.author}
              </a>
            </Fragment>
          ))}
          {" · "}
          <a href={CREDITS_PHOTO} target="_blank" rel="noopener noreferrer" className="underline">
            {t("Photo by Corey Leopold, CC BY 2.0", "Foto de Corey Leopold, CC BY 2.0")}
          </a>
        </p>
      </div>
    </footer>
  );
}
