"use client";

import Image from "next/image";
import { Car } from "lucide-react";
import { AskButton, DealerLink } from "@/components/inventory-parts";
import { isComplete, type FeaturedCar } from "@/lib/featured-car";
import { useT } from "@/lib/lang";
import { SITE } from "@/lib/site";

// No prices or payments here (California advertising rules): the dealer's page shows them.
export function UsedCard({ car }: { car: FeaturedCar }) {
  const t = useT();
  if (!isComplete(car)) return <PendingCard />;

  return (
    <article className="flex flex-col rounded-xl border border-border bg-surface p-5">
      <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-photo">
        <Image src={car.photo} alt={car.title} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw" className="object-cover" />
      </div>
      <h3 className="mt-4 text-[23px]">{car.title}</h3>
      <dl className="mt-2 flex-1 text-[14px]">
        {[
          ["VIN", car.vin],
          ["Stock #", car.stock],
          [t("Mileage", "Millaje"), `${car.miles!.toLocaleString("en-US")} ${t("miles", "millas")}`],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-1">
            <dt className="text-text-muted">{label}</dt>
            <dd className="select-text text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <DealerLink href={car.url} label={t("See official price & Carfax on DowneyNissan.com", "Ver precio oficial y Carfax en DowneyNissan.com")} />
      <AskButton
        label={t("Ask me about this car (WhatsApp)", "Pregúntame por este auto (WhatsApp)")}
        message={t(
          `Hi ${SITE.name}, is Stock #${car.stock} still available for a test drive?`,
          `Hola ${SITE.name}, ¿sigue disponible el Stock #${car.stock} para una prueba de manejo?`
        )}
      />
    </article>
  );
}

function PendingCard() {
  const t = useT();
  return (
    <article className="flex aspect-[4/3] max-sm:aspect-[5/2] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-surface p-5 text-center text-text-muted">
      <Car size={38} aria-hidden />
      <p className="font-display text-[20px] font-bold uppercase">{t("Featured car coming soon", "Auto destacado próximamente")}</p>
    </article>
  );
}
