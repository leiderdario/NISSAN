// Run: node lib/brake-drive.test.ts
import assert from "node:assert/strict";
import { brakeDrive } from "./brake-drive.ts";

const at = (time: number) => brakeDrive(time, 2.6, 0.35);
// Starts at the line, ends exactly at the stop, stopped.
assert.deepEqual(at(0), { share: 0, speed: 1, isBraking: false });
assert.equal(at(2.6).share, 1);
assert.equal(at(2.6).speed, 0);
assert.equal(at(5).share, 1);
// Full speed until the brakes bite, then braking.
assert.equal(at(1).speed, 1);
assert.equal(at(1).isBraking, false);
assert.ok(at(2).isBraking && at(2).speed < 1 && at(2).speed > 0);
// Smooth where the brakes start, and never goes backwards.
const edge = 2.6 * 0.65;
assert.ok(Math.abs(at(edge - 1e-6).share - at(edge + 1e-6).share) < 1e-5);
for (let t = 0.01; t <= 2.6; t += 0.01) assert.ok(at(t).share >= at(t - 0.01).share);

console.log("brake-drive: ok");
