"use client";

import Image from "next/image";
import { Camera } from "lucide-react";
import { DealerLink, SECTION_LINK, SectionHeading } from "@/components/inventory-parts";
import { NEW_MODELS } from "@/data/vehicles";
import { useT } from "@/lib/lang";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export function NewInventory() {
  const t = useT();

  return (
    <section className="bg-bg py-20">
      <div className="wrap">
        <SectionHeading eyebrow={t("Brand new", "Nuevos")} title={t("Nissan best sellers", "Los Nissan más vendidos")}>
          {t(
            "The three most popular new Nissans. See the ones available now on Downey Nissan's website.",
            "Los tres Nissan nuevos más populares. Mira los disponibles en el sitio web de Downey Nissan."
          )}
        </SectionHeading>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {NEW_MODELS.map((m) => (
            <article key={m.name} className="flex flex-col rounded-lg border border-border bg-surface p-5">
              <div className={cn("relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md bg-photo text-text-muted", !m.photo && "max-sm:aspect-[5/2]")}>
                {m.photo ? (
                  <Image src={m.photo} alt={`Nissan ${m.name}`} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw" className="object-cover" />
                ) : (
                  <Camera size={38} aria-hidden />
                )}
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
              <DealerLink href={m.url} label={t(`See the ${m.name} at Downey Nissan`, `Ver el ${m.name} en Downey Nissan`)} />
            </article>
          ))}
        </div>
        <DealerLink href={SITE.newInventoryUrl} className={SECTION_LINK} label={t("See all new inventory at Downey Nissan", "Ver todo el inventario nuevo en Downey Nissan")} />
      </div>
    </section>
  );
}
