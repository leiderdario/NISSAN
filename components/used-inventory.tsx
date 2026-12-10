"use client";

import { DealerLink, SECTION_LINK, SectionHeading } from "@/components/inventory-parts";
import { UsedCard } from "@/components/used-card";
import { FEATURED_CARS } from "@/config/consultant";
import { useT } from "@/lib/lang";
import { SITE } from "@/lib/site";

export function UsedInventory() {
  const t = useT();
  return (
    <section className="bg-bg py-20">
      <div className="wrap">
        <SectionHeading eyebrow={t("Pre-owned", "Seminuevos")} title={t("Featured on the lot", "Destacados en el lote")}>
          {t(
            "Selected vehicles currently available at Downey Nissan. Open any car to see its official price, Carfax report and full gallery on the dealership's website.",
            "Vehículos seleccionados disponibles actualmente en Downey Nissan. Toca cualquier auto para ver su precio oficial, reporte Carfax y galería completa en el sitio web del concesionario."
          )}
        </SectionHeading>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_CARS.map((car, i) => (
            <UsedCard key={car.vin || i} car={car} />
          ))}
        </div>
        <DealerLink href={SITE.usedInventoryUrl} className={SECTION_LINK} label={t("See all used cars at Downey Nissan", "Ver todos los autos usados en Downey Nissan")} />
      </div>
    </section>
  );
}
