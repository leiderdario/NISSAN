// Where the tires touch the road, in the car's units (it is 5 long).
export const AXLES = [1.45, -1.45];
export const TRACK = 0.86; // half the distance between left and right wheels

const STEP = 0.1; // road units between two points of a mark: short enough to look curved
const MAX_STEPS = 80; // per frame
const TELEPORT = 5; // a sideways jump this long is the next model taking its place, not a drive
const HOLD = 3; // seconds a mark stays solid
const FADE = 5; // seconds it then takes to disappear
export const MARK_LIFE = HOLD + FADE;

/** Where the parked car stands across the road, and the angle it is turned to. */
export interface Pose {
  x: number;
  angle: number;
}

/** The point of the road under each tire. */
export function wheelsAt({ x, angle }: Pose) {
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  return AXLES.flatMap((axle) => [-TRACK, TRACK].map((side) => ({ x: x + side * cos + axle * sin, z: axle * cos - side * sin })));
}

/** The poses the car went through since the last one drawn, in short steps; none if it has barely moved. */
export function posesBetween(from: Pose, to: Pose): Pose[] {
  const slide = to.x - from.x;
  const turn = to.angle - from.angle;
  if (Math.abs(slide) > TELEPORT) return [];
  const travel = Math.abs(slide) + Math.abs(turn) * Math.hypot(TRACK, AXLES[0]);
  const count = Math.min(MAX_STEPS, Math.floor(travel / STEP));
  return Array.from({ length: count }, (_, i) => ({ x: from.x + (slide * (i + 1)) / count, angle: from.angle + (turn * (i + 1)) / count }));
}

/** 1 for a fresh mark, 0 once it is gone. */
export function markStrength(age: number) {
  return Math.min(1, Math.max(0, (MARK_LIFE - age) / FADE));
}
