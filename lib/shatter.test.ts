// Run: node lib/shatter.test.ts
import assert from "node:assert/strict";
import { shatter } from "./shatter.ts";

const WIDTH = 1000;
const HEIGHT = 800;
const impact = { x: 500, y: 380, hole: 180 };
const glass = shatter(impact, WIDTH, HEIGHT, 7);

const points = (polygon: string) => polygon.split(" ").map((pair) => pair.split(",").map(Number));
const area = (polygon: string) => {
  const p = points(polygon);
  return Math.abs(p.reduce((sum, [x, y], i) => { const [nx, ny] = p[(i + 1) % p.length]; return sum + x * ny - nx * y; }, 0)) / 2;
};
const center = (polygon: string) => {
  const p = points(polygon);
  return p.reduce(([a, b], [x, y]) => [a + x / p.length, b + y / p.length], [0, 0]);
};
const distance = ([x, y]: number[]) => Math.hypot(x - impact.x, y - impact.y);

// Same seed, same glass: a resize redraws it identically.
assert.deepEqual(shatter(impact, WIDTH, HEIGHT, 7), glass);

// The pieces tile the whole screen: no gaps, no overlaps.
const total = glass.pieces.reduce((sum, piece) => sum + area(piece.points), 0);
assert.ok(Math.abs(total - WIDTH * HEIGHT) < WIDTH * HEIGHT * 0.005, `pieces cover ${total}`);
for (const piece of glass.pieces) {
  assert.ok(points(piece.points).length >= 3);
  for (const [x, y] of points(piece.points)) assert.ok(x >= -0.5 && x <= WIDTH + 0.5 && y >= -0.5 && y <= HEIGHT + 0.5);
}

// Pieces are smaller where the car hit.
const near = glass.pieces.filter((p) => distance(center(p.points)) < impact.hole);
const far = glass.pieces.filter((p) => distance(center(p.points)) > impact.hole * 2);
const mean = (list: typeof glass.pieces) => list.reduce((s, p) => s + area(p.points), 0) / list.length;
assert.ok(near.length >= 6 && mean(near) < mean(far) / 2, "no finer breakage at the impact");

// The car punches out the middle: those pieces fly first, outward.
for (const piece of glass.pieces) {
  const isInside = distance(center(piece.points)) < impact.hole;
  assert.equal(piece.isPunched, isInside);
  if (piece.isPunched) {
    assert.equal(piece.delay, 0);
    const [cx, cy] = center(piece.points);
    assert.ok((cx - impact.x) * piece.dx + (cy - impact.y) * piece.dy > 0, "punched piece flies inward");
  } else {
    assert.ok(piece.dy > HEIGHT * 0.5, "the rest falls off the screen");
  }
}

// The rest lets go from the hole outward.
const falling = glass.pieces.filter((p) => !p.isPunched).sort((a, b) => distance(center(a.points)) - distance(center(b.points)));
assert.ok(falling[0].delay < falling[falling.length - 1].delay);

// Sparks of glass burst from the impact, outward.
assert.ok(glass.sparks.length >= 20);
for (const spark of glass.sparks) assert.ok(Math.hypot(spark.dx, spark.dy) > 0 && distance([spark.x, spark.y]) < impact.hole);

console.log("shatter: ok");
