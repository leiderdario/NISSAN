// Filtering and sorting of the used cars. Pure, so it can be tested without a browser.

export interface FilterableCar {
  vin: string;
  year: number;
  name: string;
  make: string;
  miles: number;
  price: number;
  model?: string;
  body?: string;
  drive?: string;
  fuel?: string;
  transmission?: string;
}

/** The checkbox groups of the filter panel. */
export type Group = "make" | "model" | "body" | "drive" | "fuel" | "transmission";

export type Filters = Record<Group, string[]> & {
  query: string;
  maxPrice: number | null;
  minYear: number | null;
  maxMiles: number | null;
};

export const NO_FILTERS: Filters = {
  query: "",
  maxPrice: null,
  minYear: null,
  maxMiles: null,
  make: [],
  model: [],
  body: [],
  drive: [],
  fuel: [],
  transmission: [],
};

const GROUPS: Group[] = ["make", "model", "body", "drive", "fuel", "transmission"];

export const SORTS = {
  "price-low": { label: "Price: low to high", compare: (a: FilterableCar, b: FilterableCar) => a.price - b.price },
  "price-high": { label: "Price: high to low", compare: (a: FilterableCar, b: FilterableCar) => b.price - a.price },
  "miles-low": { label: "Mileage: lowest", compare: (a: FilterableCar, b: FilterableCar) => a.miles - b.miles },
  "year-new": { label: "Year: newest", compare: (a: FilterableCar, b: FilterableCar) => b.year - a.year },
};

export type Sort = keyof typeof SORTS;

export function filterCars<T extends FilterableCar>(cars: readonly T[], filters: Filters, sort: Sort): T[] {
  const needle = filters.query.trim().toLowerCase();
  return cars
    .filter(
      (car) =>
        `${car.year} ${car.name}`.toLowerCase().includes(needle) &&
        (filters.maxPrice === null || car.price <= filters.maxPrice) &&
        (filters.minYear === null || car.year >= filters.minYear) &&
        (filters.maxMiles === null || car.miles <= filters.maxMiles) &&
        GROUPS.every((group) => filters[group].length === 0 || filters[group].includes(car[group] ?? ""))
    )
    .sort(SORTS[sort].compare);
}

/** Every value a group takes among these cars, alphabetically, with how many cars have it. */
export function optionCounts(cars: readonly FilterableCar[], group: Group): [value: string, count: number][] {
  const counts = new Map<string, number>();
  for (const car of cars) {
    const value = car[group];
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts].sort(([a], [b]) => a.localeCompare(b));
}
