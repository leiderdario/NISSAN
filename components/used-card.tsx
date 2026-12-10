"use client";

import { useState } from "react";
import Image from "next/image";
import { Car, Check, ChevronDown, Copy } from "lucide-react";
import { AskButton, usd } from "@/components/inventory-parts";
import { DEALER_FEES, FINANCING } from "@/config/consultant";
import type { InventoryCar } from "@/data/inventory";
import { USED_PHOTOS, type CarPhoto } from "@/data/vehicles";
import { monthlyPayment } from "@/lib/payment";
import { SITE } from "@/lib/site";

export function UsedCard({ car }: { car: InventoryCar }) {
  const title = `${car.year} ${car.name}`;
  // The facts buyers scan for first.
  const highlights = [`${car.miles.toLocaleString("en-US")} mi`, car.fuel, car.drive, car.transmission].filter(Boolean);

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface p-5">
      <CarImage photo={USED_PHOTOS[car.vin]} alt={title} />
      <h3 className="mt-4 text-[23px]">{title}</h3>
      <div className="mt-2 flex items-baseline justify-between">
        <span className="text-[22px] font-bold text-accent">{usd(car.price)}</span>
        <span className="text-[14px] font-semibold">≈ {usd(monthlyPayment(car.price, FINANCING))}/mo*</span>
      </div>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {highlights.map((fact) => (
          <li key={fact} className="rounded-full border border-border bg-bg px-2.5 py-1 text-[12.5px] font-medium">
            {fact}
          </li>
        ))}
      </ul>
      <CarDetails car={car} />
      <AskButton message={`Hi ${SITE.name}, is the ${title} (VIN ${car.vin}) still available?`} />
    </article>
  );
}

/** The fine print, folded away until asked for. */
function CarDetails({ car }: { car: InventoryCar }) {
  const rows = [
    ["Body style", car.body],
    ["Engine", car.engine],
    ["Fuel", car.fuel],
    ["Drivetrain", car.drive],
    ["Transmission", car.transmission],
    ["Doors", car.doors],
    ["Mileage", `${car.miles.toLocaleString("en-US")} miles`],
    ["Built in", car.builtIn],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <details className="group mt-3 rounded-lg border border-border bg-bg">
      <summary data-cursor="link" className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5 font-display text-[16px] font-bold uppercase tracking-wide [&::-webkit-details-marker]:hidden">
        Full details
        <ChevronDown size={18} aria-hidden className="transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-border px-3 pb-3 text-[13px]">
        <dl className="divide-y divide-border">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3 py-1.5">
              <dt className="text-text-muted">{label}</dt>
              <dd className="text-right font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <CopyVin vin={car.vin} />
        <p className="mt-3 font-bold">Fees inside the listed price</p>
        <dl className="mt-1">
          {DEALER_FEES.map((fee) => (
            <div key={fee.label} className="flex justify-between gap-3 py-0.5 text-text-muted">
              <dt>{fee.label}</dt>
              <dd>{usd(fee.amount)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-1 text-[12px] text-text-muted">As shown on dealer listings. Taxes not included; confirm before buying.</p>
        <p className="mt-3 rounded-md bg-surface p-2.5">
          <strong>Colors, history report and features:</strong> ask me and I&apos;ll send them for this exact car.
        </p>
      </div>
    </details>
  );
}

function CopyVin({ vin }: { vin: string }) {
  const [isCopied, setCopied] = useState(false);
  const copy = () => {
    // Without clipboard permission the VIN is still on screen to select by hand.
    navigator.clipboard?.writeText(vin).then(
      () => setCopied(true),
      () => setCopied(false)
    );
  };
  return (
    <button type="button" onClick={copy} data-cursor="link" className="mt-2 flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-dashed border-text-muted px-2.5 py-2 font-mono text-[12px]">
      <span className="select-text">VIN {vin}</span>
      {isCopied ? <Check size={15} aria-label="Copied" /> : <Copy size={15} aria-label="Copy VIN" />}
    </button>
  );
}

function CarImage({ photo, alt }: { photo?: CarPhoto; alt: string }) {
  return (
    <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md bg-photo">
      {photo ? (
        <Image
          src={photo.url}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
          className={photo.isStock ? "object-contain p-2" : "object-cover"}
        />
      ) : (
        <span className="flex flex-col items-center gap-2 text-[12.5px] text-text-muted">
          <Car size={34} />
          Photos on request
        </span>
      )}
      {photo?.isStock && (
        <span className="absolute bottom-2 left-2 rounded-sm bg-text/80 px-2 py-1 text-[10.5px] uppercase tracking-wide text-bg">
          Stock photo
        </span>
      )}
    </div>
  );
}
