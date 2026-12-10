"use client";

import { useEffect, useRef } from "react";
import { ChevronDown, X } from "lucide-react";
import { INVENTORY } from "@/data/inventory";
import { NO_FILTERS, optionCounts, type Filters, type Group } from "@/lib/inventory-filter";

export const GROUP_LABELS: Record<Group, string> = {
  make: "Make",
  model: "Model",
  body: "Body style",
  drive: "Drivetrain",
  fuel: "Fuel type",
  transmission: "Transmission",
};

type RangeKey = "maxPrice" | "minYear" | "maxMiles";

export const RANGES: { key: RangeKey; label: string; options: number[]; text: (n: number) => string }[] = [
  { key: "maxPrice", label: "Price", options: [15000, 20000, 25000, 30000, 35000, 45000], text: (n) => `Under $${n / 1000}K` },
  { key: "minYear", label: "Year", options: [2026, 2025, 2024, 2023, 2021], text: (n) => `${n} or newer` },
  { key: "maxMiles", label: "Mileage", options: [10000, 20000, 30000, 40000, 60000], text: (n) => `Under ${n / 1000}K miles` },
];

interface FilterDrawerProps {
  filters: Filters;
  resultCount: number;
  onChange: (filters: Filters) => void;
  onClose: () => void;
}

/** Slides in from the side. A native <dialog> traps focus and closes on Escape by itself. */
export function FilterDrawer({ filters, resultCount, onChange, onClose }: FilterDrawerProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  const toggle = (group: Group, value: string) => {
    const chosen = filters[group].includes(value) ? filters[group].filter((v) => v !== value) : [...filters[group], value];
    // A model only makes sense while its make is still allowed.
    const model = group === "make" ? [] : filters.model;
    onChange({ ...filters, model, [group]: chosen });
  };

  // Models are listed for the chosen makes only, so the list stays short.
  const scope = (group: Group) =>
    group === "model" && filters.make.length > 0 ? INVENTORY.filter((c) => filters.make.includes(c.make)) : INVENTORY;

  return (
    <dialog
      ref={dialog}
      aria-label="Filter used cars"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      data-lenis-prevent
      className="m-0 h-dvh max-h-none w-[min(360px,90vw)] bg-bg p-0 text-text backdrop:bg-black/60"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between bg-asphalt px-5 py-4 text-white">
          <h3 className="text-[26px]">Filters</h3>
          <button type="button" onClick={onClose} aria-label="Close filters" className="cursor-pointer p-1">
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {RANGES.map(({ key, label, options, text }) => (
            <Section key={key} label={label} count={filters[key] === null ? 0 : 1}>
              <select
                aria-label={label}
                value={filters[key] ?? ""}
                onChange={(e) => onChange({ ...filters, [key]: e.target.value ? Number(e.target.value) : null })}
                className="w-full rounded-lg border border-text-muted bg-bg px-3 py-2.5 text-[15px]"
              >
                <option value="">Any</option>
                {options.map((n) => (
                  <option key={n} value={n}>
                    {text(n)}
                  </option>
                ))}
              </select>
            </Section>
          ))}
          {(Object.keys(GROUP_LABELS) as Group[]).map((group) => (
            <Section key={group} label={GROUP_LABELS[group]} count={filters[group].length}>
              {optionCounts(scope(group), group).map(([value, count]) => (
                <label key={value} className="flex min-h-10 cursor-pointer items-center gap-3 text-[15px]">
                  <input type="checkbox" checked={filters[group].includes(value)} onChange={() => toggle(group, value)} className="h-[18px] w-[18px] accent-accent" />
                  <span className="flex-1">{value}</span>
                  <span className="text-[13px] text-text-muted">{count}</span>
                </label>
              ))}
            </Section>
          ))}
        </div>

        <div className="flex gap-3 border-t border-border p-4">
          <button type="button" onClick={() => onChange({ ...NO_FILTERS, query: filters.query })} className="cursor-pointer rounded-full border border-text-muted px-5 text-[13px] font-bold uppercase">
            Clear all
          </button>
          <button type="button" onClick={onClose} className="flex-1 cursor-pointer rounded-full bg-accent py-3.5 text-[14px] font-bold uppercase tracking-wide text-white hover:bg-accent-hover">
            Show {resultCount} {resultCount === 1 ? "car" : "cars"}
          </button>
        </div>
      </div>
    </dialog>
  );
}

function Section({ label, count, children }: { label: string; count: number; children: React.ReactNode }) {
  return (
    <details className="group border-b border-border">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-display text-[19px] font-bold uppercase tracking-wide [&::-webkit-details-marker]:hidden">
        <span>
          {label}
          {count > 0 && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[13px] text-white">{count}</span>}
        </span>
        <ChevronDown size={20} aria-hidden className="transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-5 pb-4">{children}</div>
    </details>
  );
}
