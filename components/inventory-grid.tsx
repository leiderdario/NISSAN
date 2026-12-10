"use client";

import { useState } from "react";
import Image from "next/image";
import { AskButton, DealerLink, SECTION_LINK, SectionHeading } from "@/components/inventory-parts";
import { NEW_MODELS, type NewCategory } from "@/data/vehicles";
import { useT, type Text } from "@/lib/lang";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

const NEW_FILTERS: { label: Text; value: NewCategory | "all" }[] = [
  { label: ["All", "Todos"], value: "all" },
  { label: ["SUVs", "SUVs"], value: "suv" },
  { label: ["Cars", "Autos"], value: "car" },
  { label: ["Electric & Hybrid", "Eléctricos e híbridos"], value: "electric" },
  { label: ["Trucks", "Camionetas"], value: "truck" },
];

export function NewInventory() {
  const t = useT();
  const [filter, setFilter] = useState<NewCategory | "all">("all");
  const models = NEW_MODELS.filter((m) => filter === "all" || m.categories.includes(filter));

  return (
    <section className="bg-bg py-20">
      <div className="wrap">
        <SectionHeading eyebrow={t("Brand new", "Nuevos")} title={t("Explore new Nissans", "Explora los Nissan nuevos")}>
          {t(
            "Pick any model and message me. I'll send you a video of the car, the available trims and the dealership's current offers.",
            "Selecciona cualquier modelo y escríbeme para enviarte un video del auto, versiones disponibles y las ofertas actuales del concesionario."
          )}
        </SectionHeading>
        <div className="flex flex-wrap gap-2.5">
          {NEW_FILTERS.map((o) => (
            <button
              key={o.value}
              onClick={() => setFilter(o.value)}
              aria-pressed={filter === o.value}
              className={cn(
                "rounded-full border px-5 py-2 text-[13px] tracking-[0.02em] transition-all",
                filter === o.value ? "border-accent bg-accent font-bold text-bg hover:bg-accent-hover" : "border-border bg-bg hover:border-text-muted"
              )}
            >
              {t(...o.label)}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {models.map((m) => (
            <article key={m.name} className="flex flex-col rounded-lg border border-border bg-surface p-5">
              <div className="relative aspect-[4/3] rounded-md bg-photo">
                <Image src={m.image} alt={`Nissan ${m.name}`} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw" className="object-contain p-3" />
              </div>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">{t(...m.type)}</p>
              <h3 className="mt-1 text-[26px]">Nissan {m.name}</h3>
              <ul className="mt-3 flex flex-1 flex-wrap content-start gap-2">
                {m.specs.map((spec) => (
                  <li key={spec[0]} className="rounded-full border border-border bg-bg px-3 py-1 text-[12.5px]">
                    {t(...spec)}
                  </li>
                ))}
              </ul>
              <AskButton
                label={t("Get today's offers on WhatsApp", "Pedir ofertas de hoy por WhatsApp")}
                message={t(
                  `Hi ${SITE.name}, can you send me today's availability and offers for the Nissan ${m.name}?`,
                  `Hola ${SITE.name}, ¿me puedes enviar disponibilidad y ofertas de hoy para el Nissan ${m.name}?`
                )}
              />
            </article>
          ))}
        </div>
        <DealerLink href={SITE.newInventoryUrl} className={SECTION_LINK} label={t("See all new inventory at Downey Nissan", "Ver todo el inventario nuevo en Downey Nissan")} />
      </div>
    </section>
  );
}
