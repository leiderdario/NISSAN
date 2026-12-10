// Run: node lib/road-path.test.ts
import assert from "node:assert/strict";
import { isGreen, roadMetrics, roadPath } from "./road-path.ts";

for (const width of [360, 390, 640, 768, 1024, 1280, 1328, 1354, 1440, 1920, 2560]) {
  const { roadWidth, inset, hasTab } = roadMetrics(width);
  const gutter = Math.max(width < 640 ? 20 : 32, (width - 1240) / 2 + (width < 640 ? 20 : 32));
  // Stays on screen and never covers the content column.
  assert.ok(inset - roadWidth / 2 >= 0 && inset + roadWidth / 2 <= gutter, `road leaves the gutter at ${width}`);
  // Where the side button sits on the screen edge, the road passes beside it (the button is 38px wide).
  if (hasTab) assert.ok(inset - roadWidth / 2 >= 38, `road under the side button at ${width}`);
}

const numbers = (d: string) => d.match(/-?\d+(\.\d+)?/g)!.map(Number);
for (const side of ["left", "right"] as const) {
  const p = numbers(roadPath({ width: 1366, startY: 100, endY: 4000, side }));
  // Starts and ends in the middle of the page, at the given heights.
  assert.deepEqual([p[0], p[1], p.at(-2), p.at(-1)], [683, 100, 683, 4000]);
  // Heads to the requested side.
  const straight = p[6];
  assert.ok(side === "left" ? straight < 683 : straight > 683);
  // Only ever goes down, so the car can be placed by scroll height.
  const ys = p.filter((_, i) => i % 2 === 1);
  ys.forEach((y, i) => assert.ok(i === 0 || y >= ys[i - 1], `path goes back up at ${y}`));
}

// A light is red while the car is far, green as it nears and crosses, and red again once it is gone.
assert.deepEqual([0, 700, 850, 1000, 1100, 1300].map((carY) => isGreen(carY, 1000)), [false, false, true, true, true, false]);

console.log("road-path: ok");
