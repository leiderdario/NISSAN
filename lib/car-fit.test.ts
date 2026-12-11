// Run: node lib/car-fit.test.ts
import assert from "node:assert/strict";
import { fitDistance } from "./car-fit.ts";

const CAR = { width: 2.26, length: 5 };
const HALF_FOV = (16 * Math.PI) / 180;
const PHONE = 390 / 844;
const at = (spin: number, aspect = PHONE) => fitDistance(spin, CAR, HALF_FOV, aspect, 0.94);

// A phone has to back off to show the car sideways.
assert.ok(at(Math.PI / 2) > at(0) * 1.5);
// Both sides, the front and the back frame alike, however many turns it has made.
assert.ok(Math.abs(at(Math.PI / 2) - at(-Math.PI / 2)) < 1e-9);
assert.ok(Math.abs(at(0) - at(Math.PI)) < 1e-9);
assert.ok(Math.abs(at(0.7) - at(0.7 + 4 * Math.PI)) < 1e-9);
// Every corner stays inside the picture at every angle, and the camera stays over the ground (30 units).
for (const aspect of [PHONE, 1, 1.8]) {
  for (let spin = 0; spin < Math.PI * 2; spin += 0.05) {
    const distance = at(spin, aspect);
    assert.ok(distance < 30);
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => [(a * CAR.width) / 2, (b * CAR.length) / 2])) {
      const side = Math.abs(x * Math.cos(spin) + z * Math.sin(spin));
      const depth = distance - (z * Math.cos(spin) - x * Math.sin(spin));
      assert.ok(side / (depth * Math.tan(HALF_FOV) * aspect) <= 0.94 + 1e-9);
    }
  }
}

console.log("car-fit: ok");
