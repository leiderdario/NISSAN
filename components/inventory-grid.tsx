"use client";

import { useState } from "react";
import Image from "next/image";
import { NEW_MODELS, USED_PHOTOS } from "@/data/vehicles";
import { INVENTORY } from "@/data/inventory";
import { Button } from "@/components/ui/button";
import { AskButton, Disclaimer, PAYMENT_NOTE, SectionHeading, usd } from "@/components/inventory-parts";
import { UsedCard } from "@/components/used-card";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

const NEW_FILTERS = [
  { label: "All", value: "all" },
  { label: "SUVs", value: "suv" },
  { label: "Cars", value: "car" },
  { label: "Electric & Hybrid", value: "electric" },
  { label: "Trucks", value: "truck" },
];

function Pills({
  options,
  active,
  onSelect,
}: {
  options: { label: string; value: string }[];
  active: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onSelect(o.value)}
          aria-pressed={active === o.value}
          className={cn(
            "rounded-full border px-5 py-2 text-[13px] tracking-[0.02em] transition-all",
            active === o.value
              ? "border-accent bg-accent font-bold text-bg hover:bg-accent-hover"
              : "border-border bg-bg hover:border-text-muted"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function NewInventory() {
  const [filter, setFilter] = useState("all");
  const models = NEW_MODELS.filter(
    (m) => filter === "all" || m.categories.some((c) => c === filter)
  );

  return (
    <section className="bg-bg py-20">
      <div className="wrap">
        <SectionHeading eyebrow="Brand new" title="New Nissans">
          Pick a model and message me for today's price, available trims and current offers.
        </SectionHeading>
        <Pills options={NEW_FILTERS} active={filter} onSelect={setFilter} />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {models.map((m) => (
            <article key={m.name} className="flex flex-col rounded-lg border border-border bg-surface p-5">
              <div className="relative aspect-[4/3] rounded-md bg-photo">
                <Image
                  src={m.image}
                  alt={`Nissan ${m.name}`}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                  className="object-contain p-3"
                />
              </div>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                {m.type}
              </p>
              <h3 className="mt-1 text-[26px]">Nissan {m.name}</h3>
              <p className="mt-2 text-[14px] text-text-muted">
                {m.msrpFrom ? (
                  <>
                    Starting at <span className="text-[20px] font-bold text-accent">{usd(m.msrpFrom)}</span> MSRP
                  </>
                ) : (
                  "Ask for price"
                )}
              </p>
              <ul className="mt-3 flex flex-1 flex-wrap content-start gap-2">
                {m.specs.map((spec) => (
                  <li key={spec} className="rounded-full border border-border bg-bg px-3 py-1 text-[12.5px]">
                    {spec}
                  </li>
                ))}
              </ul>
              <AskButton message={`Hi ${SITE.name}, I'm interested in a new Nissan ${m.name}. Can you send me price and availability?`} />
            </article>
          ))}
        </div>
        <Disclaimer>MSRP is the manufacturer's suggested price for the base trim, excluding taxes, fees and destination charges. Subject to change.</Disclaimer>

        <UsedTeaser />
      </div>
    </section>
  );
}

// Used cars live in the second tab, so a few are shown here to make them visible.
function UsedTeaser() {
  const featured = INVENTORY.filter(
    (c) => c.name.startsWith("Nissan") && USED_PHOTOS[c.vin]?.isStock === false
  ).slice(0, 3);

  return (
    <div className="mt-24 border-t border-border pt-16">
      <SectionHeading eyebrow="Pre-owned" title="Looking for a used car?">
        {`${INVENTORY.length} used cars as listed on ${SITE.inventoryDate}. Here are a few of them.`}
      </SectionHeading>
      <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((c) => (
          <UsedCard key={c.vin} car={c} />
        ))}
      </div>
      <Disclaimer>{PAYMENT_NOTE}</Disclaimer>
      <Button
        variant="line"
        className="mx-auto mt-10 flex rounded-full"
        onClick={() => window.dispatchEvent(new CustomEvent("switch-tab", { detail: "used" }))}
      >
        See all {INVENTORY.length} used cars
      </Button>
    </div>
  );
}
