// Run: node lib/inventory-filter.test.ts
import assert from "node:assert/strict";
import { filterCars, NO_FILTERS, optionCounts, type FilterableCar } from "./inventory-filter.ts";

const cars: FilterableCar[] = [
  { vin: "a", year: 2021, name: "Ford Escape SE", make: "Ford", miles: 71000, price: 13772, body: "SUV", drive: "AWD", fuel: "Gasoline" },
  { vin: "b", year: 2024, name: "Nissan Leaf SV Plus", make: "Nissan", miles: 36000, price: 14393, body: "Hatchback", drive: "2WD", fuel: "Electric" },
  { vin: "c", year: 2025, name: "Nissan Rogue SV", make: "Nissan", miles: 9000, price: 26000, body: "SUV", fuel: "Gasoline" },
];
const vins = (list: FilterableCar[]) => list.map((c) => c.vin).join("");

assert.equal(vins(filterCars(cars, NO_FILTERS, "price-low")), "abc");
assert.equal(vins(filterCars(cars, NO_FILTERS, "price-high")), "cba");
assert.equal(vins(filterCars(cars, NO_FILTERS, "miles-low")), "cba");
assert.equal(vins(filterCars(cars, NO_FILTERS, "year-new")), "cba");
// The original list is left alone.
assert.equal(vins(cars), "abc");

assert.equal(vins(filterCars(cars, { ...NO_FILTERS, maxPrice: 15000 }, "price-low")), "ab");
assert.equal(vins(filterCars(cars, { ...NO_FILTERS, minYear: 2024 }, "price-low")), "bc");
assert.equal(vins(filterCars(cars, { ...NO_FILTERS, maxMiles: 40000 }, "price-low")), "bc");
// Several choices in one group widen the search; separate groups narrow it.
assert.equal(vins(filterCars(cars, { ...NO_FILTERS, body: ["SUV", "Hatchback"] }, "price-low")), "abc");
assert.equal(vins(filterCars(cars, { ...NO_FILTERS, body: ["SUV"], make: ["Nissan"] }, "price-low")), "c");
// A car with no data for a field is not shown when that field is filtered.
assert.equal(vins(filterCars(cars, { ...NO_FILTERS, drive: ["AWD", "2WD"] }, "price-low")), "ab");
// Search ignores case and matches year or name.
assert.equal(vins(filterCars(cars, { ...NO_FILTERS, query: "  LEAF " }, "price-low")), "b");
assert.equal(vins(filterCars(cars, { ...NO_FILTERS, query: "2025" }, "price-low")), "c");

assert.deepEqual(optionCounts(cars, "body"), [["Hatchback", 1], ["SUV", 2]]);
assert.deepEqual(optionCounts(cars, "drive"), [["2WD", 1], ["AWD", 1]]);

console.log("inventory-filter: ok");
