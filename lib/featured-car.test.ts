// Run: node lib/featured-car.test.ts
import assert from "node:assert/strict";
import { isComplete } from "./featured-car.ts";

const car = {
  title: "2023 Nissan Rogue SV",
  vin: "JN1BZ4BH5RM360222",
  stock: "P1234",
  miles: 0,
  photo: "/rogue.jpg",
  url: "https://www.downeynissan.com/inventory/rogue/",
};

assert.equal(isComplete(car), true);
assert.equal(isComplete({ ...car, vin: "JN1BZ4BH5" }), false);
assert.equal(isComplete({ ...car, stock: "" }), false);
assert.equal(isComplete({ ...car, miles: null }), false);
assert.equal(isComplete({ ...car, photo: "" }), false);
assert.equal(isComplete({ ...car, url: "https://example.com/" }), false);
console.log("featured-car: ok");
