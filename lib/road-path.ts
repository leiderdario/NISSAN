// The road that runs down the page beside the content: from the middle, out to one margin, and back
// to the middle where the visitor "arrives" at the contact section.

export type Side = "left" | "right";

const CONTENT_WIDTH = 1240; // matches .wrap in globals.css
const TAB = 38; // width of the New/Used button on the screen edge (split-experience.tsx)

export function roadMetrics(width: number): { roadWidth: number; inset: number; hasTab: boolean } {
  const padding = width < 640 ? 20 : 32;
  const gutter = Math.max(padding, (width - CONTENT_WIDTH) / 2 + padding);
  const hasTab = gutter >= TAB * 2; // room for the edge button and the road side by side
  const roadWidth = hasTab ? Math.min(40, gutter - TAB - 6) : Math.max(14, gutter - 6);
  const inset = hasTab ? gutter - roadWidth / 2 - 3 : gutter / 2; // from the edge to the road's middle
  return { roadWidth, inset, hasTab };
}

interface RoadShape {
  width: number;
  startY: number;
  endY: number;
  side: Side;
}

export function roadPath({ width, startY, endY, side }: RoadShape): string {
  const { inset } = roadMetrics(width);
  const middle = width / 2;
  const x = side === "left" ? inset : width - inset;
  const bend = Math.min(220, (endY - startY) / 2);
  return (
    `M${middle} ${startY} C${middle} ${startY + bend * 0.5} ${x} ${startY + bend * 0.5} ${x} ${startY + bend} ` +
    `L${x} ${endY - bend} C${x} ${endY - bend * 0.5} ${middle} ${endY - bend * 0.5} ${middle} ${endY}`
  );
}

const SEES_AHEAD = 180; // px before a traffic light where it turns green
const SEES_BEHIND = 130; // px after it where it turns red again

export function isGreen(carY: number, lightY: number): boolean {
  return carY > lightY - SEES_AHEAD && carY < lightY + SEES_BEHIND;
}
