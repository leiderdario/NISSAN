"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Disclaimer, PAYMENT_NOTE, SectionHeading } from "@/components/inventory-parts";
import { UsedCard } from "@/components/used-card";
import { FilterDrawer, GROUP_LABELS, RANGES } from "@/components/used-filters";
import { INVENTORY } from "@/data/inventory";
import { filterCars, NO_FILTERS, SORTS, type Filters, type Group, type Sort } from "@/lib/inventory-filter";
import { SITE } from "@/lib/site";

const PAGE_SIZE = 12;

/** One removable label per active filter. */
function chips(filters: Filters): { label: string; without: Filters }[] {
  const ranges = RANGES.flatMap(({ key, text }) => {
    const value = filters[key];
    return value === null ? [] : [{ label: text(value), without: { ...filters, [key]: null } }];
  });
  const choices = (Object.keys(GROUP_LABELS) as Group[]).flatMap((group) =>
    filters[group].map((value) => ({ label: value, without: { ...filters, [group]: filters[group].filter((v) => v !== value) } }))
  );
  return [...ranges, ...choices];
}

export function UsedInventory() {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [sort, setSort] = useState<Sort>("price-low");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [isDrawerOpen, setDrawerOpen] = useState(false);

  const cars = filterCars(INVENTORY, filters, sort);
  const active = chips(filters);
  const apply = (next: Filters) => {
    setFilters(next);
    setLimit(PAGE_SIZE);
  };

  return (
    <section className="bg-bg py-20">
      <div className="wrap">
        <SectionHeading eyebrow="Used cars" title="Pre-Owned">
          {`${INVENTORY.length} used cars as listed on ${SITE.inventoryDate}. Open “Full details” on any car for the fine print.`}
        </SectionHeading>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            data-cursor="link"
            className="flex cursor-pointer items-center gap-2 rounded-full bg-asphalt px-5 py-2.5 text-[14px] font-bold uppercase tracking-wide text-white hover:bg-asphalt-2"
          >
            <SlidersHorizontal size={17} aria-hidden />
            Filters
            {active.length > 0 && <span className="rounded-full bg-accent px-2 text-[12px]">{active.length}</span>}
          </button>
          <input
            type="search"
            value={filters.query}
            onChange={(e) => apply({ ...filters, query: e.target.value })}
            placeholder="Search make, model or year"
            aria-label="Search used cars"
            className="min-w-0 flex-1 rounded-full border border-text-muted bg-bg px-5 py-2.5 text-[14px] sm:max-w-[320px]"
          />
          <select
            aria-label="Sort used cars"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="rounded-full border border-text-muted bg-bg px-4 py-2.5 text-[14px] sm:ml-auto"
          >
            {Object.entries(SORTS).map(([key, { label }]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {active.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => apply({ ...NO_FILTERS, query: filters.query })} className="cursor-pointer rounded-full bg-text px-4 py-1.5 text-[13px] font-bold text-bg">
              Clear all
            </button>
            {active.map((chip) => (
              <button key={chip.label} type="button" onClick={() => apply(chip.without)} aria-label={`Remove ${chip.label}`} className="flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-[13px]">
                {chip.label}
                <X size={14} aria-hidden />
              </button>
            ))}
          </div>
        )}

        <p aria-live="polite" className="mt-6 font-display text-[22px] font-bold uppercase">
          {cars.length} {cars.length === 1 ? "car" : "cars"}
        </p>
        {/* items-start: opening one card's details must not stretch its neighbours. */}
        <div className="mt-4 grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cars.slice(0, limit).map((car) => (
            <UsedCard key={car.vin} car={car} />
          ))}
        </div>

        {cars.length > 0 && <Disclaimer>{PAYMENT_NOTE}</Disclaimer>}
        {cars.length === 0 && <p className="mt-4 text-text-muted">No cars match those filters.</p>}
        {cars.length > limit && (
          <button
            onClick={() => setLimit((n) => n + PAGE_SIZE)}
            className="mx-auto mt-10 block rounded-full border border-text-muted px-7 py-3 text-[13px] font-bold uppercase tracking-[0.06em] hover:bg-surface"
          >
            Show more ({cars.length - limit})
          </button>
        )}
      </div>

      {isDrawerOpen && <FilterDrawer filters={filters} resultCount={cars.length} onChange={apply} onClose={() => setDrawerOpen(false)} />}
    </section>
  );
}
