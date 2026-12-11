// Run: node lib/tire-tracks.test.ts
import assert from "node:assert/strict";
import { MARK_LIFE, markStrength, posesBetween, wheelsAt } from "./tire-tracks.ts";

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

// Facing the viewer, the front left tire is ahead and to the left, where the braking marks end.
assert.deepEqual(wheelsAt({ x: 0, angle: 0 })[0], { x: -0.86, z: 1.45 });
// Turning in place keeps every tire on one circle; a quarter turn swaps the axes as three.js does.
const radius = Math.hypot(0.86, 1.45);
for (let angle = 0; angle < 7; angle += 0.3) for (const w of wheelsAt({ x: 0, angle })) assert.ok(near(Math.hypot(w.x, w.z), radius));
const quarter = wheelsAt({ x: 0, angle: Math.PI / 2 })[0];
assert.ok(near(quarter.x, 1.45) && near(quarter.z, 0.86));
// Standing still draws nothing.
assert.equal(posesBetween({ x: 0, angle: 1 }, { x: 0, angle: 1 }).length, 0);
// A slow frame still draws a curve: short steps that end exactly where the car is.
const steps = posesBetween({ x: 0, angle: 0 }, { x: 0, angle: Math.PI / 2 });
assert.ok(steps.length > 10);
assert.ok(near(steps.at(-1)!.angle, Math.PI / 2));
// The next model appears on the other side of the road: no line across it.
assert.equal(posesBetween({ x: -15, angle: 0 }, { x: 15, angle: 0 }).length, 0);
// Marks stay solid, then fade away completely.
assert.equal(markStrength(0), 1);
assert.equal(markStrength(2), 1);
assert.ok(markStrength(MARK_LIFE - 1) > 0 && markStrength(MARK_LIFE - 1) < 1);
assert.equal(markStrength(MARK_LIFE), 0);
assert.equal(markStrength(Infinity), 0);

console.log("tire-tracks: ok");
