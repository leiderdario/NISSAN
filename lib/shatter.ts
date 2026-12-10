// The screen as a pane of tempered glass the car punches through: it breaks into irregular pieces
// (finer where it was hit), the middle ones fly at the viewer and the rest drop away.
import { seeded } from "./seeded.ts";

/** Where the glass was hit and how big the hole the car makes is, in px. */
export interface Impact {
  x: number;
  y: number;
  hole: number;
}

export interface Piece {
  /** SVG polygon points */
  points: string;
  /** knocked out by the car: flies toward the viewer instead of falling */
  isPunched: boolean;
  /** how far it travels, in px */
  dx: number;
  dy: number;
  /** degrees it turns in the screen plane and tips over toward the viewer */
  spin: number;
  tilt: number;
  /** ms before it lets go */
  delay: number;
}

export interface Spark {
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
}

export interface Glass {
  pieces: Piece[];
  sparks: Spark[];
}

const SECTORS = 15; // splinters per ring
const RING_GROWTH = 1.75; // each ring of splinters this much farther out than the last
const NEAR_PIECES = 14; // small pieces where the car hits
const SPARKS = 30;
const HOLD = 320; // ms the broken pane hangs before it falls
const SPREAD = 520; // ms between the first and the last piece letting go

type Point = [x: number, y: number];

/** Keeps the part of a convex polygon closer to `site` than to `other` (one Voronoi wall). */
function clip(polygon: Point[], site: Point, other: Point): Point[] {
  const nx = other[0] - site[0];
  const ny = other[1] - site[1];
  const mx = (site[0] + other[0]) / 2;
  const my = (site[1] + other[1]) / 2;
  const side = ([x, y]: Point) => (x - mx) * nx + (y - my) * ny;
  return polygon.flatMap((point, i) => {
    const next = polygon[(i + 1) % polygon.length];
    const a = side(point);
    const b = side(next);
    const kept: Point[] = a <= 0 ? [point] : [];
    if ((a < 0 && b > 0) || (a > 0 && b < 0)) {
      const t = a / (a - b);
      kept.push([point[0] + (next[0] - point[0]) * t, point[1] + (next[1] - point[1]) * t]);
    }
    return kept;
  });
}

/** Seeds for the pieces: rings around the impact, growing apart outward, so the cells come out as long
 * splinters pointing at the hit (like tempered glass) instead of an even honeycomb. */
function sites({ x, y, hole }: Impact, width: number, height: number, random: () => number): Point[] {
  const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  const rings: Point[] = [];
  for (let radius = hole * 0.75; radius < reach * 1.15; radius *= RING_GROWTH) {
    const offset = random();
    for (let i = 0; i < SECTORS; i++) {
      const angle = ((i + offset + (random() - 0.5) * 0.7) / SECTORS) * Math.PI * 2;
      const r = radius * (0.85 + random() * 0.3);
      rings.push([x + Math.cos(angle) * r, y + Math.sin(angle) * r]);
    }
  }
  const near = Array.from({ length: NEAR_PIECES }, (_, i): Point => {
    const angle = ((i + random() * 0.8) / NEAR_PIECES) * Math.PI * 2;
    const radius = hole * 0.7 * Math.sqrt(random());
    return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
  });
  return [...rings, ...near];
}

export function shatter(impact: Impact, width: number, height: number, seed: number): Glass {
  const random = seeded(seed);
  const all = sites(impact, width, height, random);
  const screen: Point[] = [[0, 0], [width, 0], [width, height], [0, height]];
  const reach = Math.hypot(Math.max(impact.x, width - impact.x), Math.max(impact.y, height - impact.y));

  const pieces = all.flatMap((site) => {
    const cell = all.reduce((polygon, other) => (other === site || polygon.length < 3 ? polygon : clip(polygon, site, other)), screen);
    if (cell.length < 3) return [];
    const cx = cell.reduce((sum, [px]) => sum + px, 0) / cell.length;
    const cy = cell.reduce((sum, [, py]) => sum + py, 0) / cell.length;
    const away = Math.hypot(cx - impact.x, cy - impact.y);
    const isPunched = away < impact.hole;
    const push = isPunched ? impact.hole * (0.6 + random() * 0.8) : 0;
    return [{
      points: cell.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" "),
      isPunched,
      dx: isPunched ? ((cx - impact.x) / (away || 1)) * push : (cx - impact.x) * 0.12 + (random() - 0.5) * 60,
      dy: isPunched ? ((cy - impact.y) / (away || 1)) * push : height * (0.8 + random() * 0.4),
      spin: (random() - 0.5) * (isPunched ? 120 : 70),
      tilt: (random() - 0.5) * 140,
      delay: isPunched ? 0 : Math.round(HOLD + (away / reach) * SPREAD + random() * 60),
    }];
  });

  const sparks = Array.from({ length: SPARKS }, () => {
    const angle = random() * Math.PI * 2;
    const start = impact.hole * 0.45 * random();
    const flight = impact.hole * (1 + random() * 2.2);
    return {
      x: impact.x + Math.cos(angle) * start,
      y: impact.y + Math.sin(angle) * start,
      dx: Math.cos(angle) * flight,
      dy: Math.sin(angle) * flight,
      size: 2 + random() * 5,
    };
  });

  return { pieces, sparks };
}
