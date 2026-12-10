"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { shatter, type Impact } from "@/lib/shatter";

const SEED = 7; // the same break on every visit
const LIFETIME = 2200; // ms: by then every piece has fallen and the glass is removed

interface ShatteredGlassProps {
  isBroken: boolean;
  /** where the car hits, for a box of this size in px */
  locate: (width: number, height: number) => Impact;
}

/** The screen breaks as the car arrives, then falls away and leaves it clean. Animations live in globals.css. */
export function ShatteredGlass({ isBroken, locate }: ShatteredGlassProps) {
  const box = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [isGone, setGone] = useState(false);

  useEffect(() => {
    const svg = box.current;
    if (!svg) return;
    const { width, height } = svg.getBoundingClientRect();
    setSize({ width, height });
  }, []);

  useEffect(() => {
    if (!isBroken) return;
    const timer = setTimeout(() => setGone(true), LIFETIME);
    return () => clearTimeout(timer);
  }, [isBroken]);

  const glass = useMemo(() => size && shatter(locate(size.width, size.height), size.width, size.height, SEED), [size, locate]);
  if (isGone) return null;
  const impact = size && locate(size.width, size.height);

  return (
    <svg ref={box} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      {isBroken && glass && impact && (
        <g className="glass-break">
          <circle cx={impact.x} cy={impact.y} r={impact.hole * 1.6} fill="url(#glass-flash)" className="glass-flash" />
          <defs>
            <radialGradient id="glass-flash">
              <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
          </defs>
          {glass.pieces.map((piece, i) => (
            <polygon
              key={i}
              points={piece.points}
              className={piece.isPunched ? "glass-piece glass-punched" : "glass-piece"}
              style={{
                "--dx": `${piece.dx.toFixed(0)}px`,
                "--dy": `${piece.dy.toFixed(0)}px`,
                "--spin": `${piece.spin.toFixed(0)}deg`,
                "--tilt": `${piece.tilt.toFixed(0)}deg`,
                animationDelay: `${piece.delay}ms`,
              } as CSSProperties}
            />
          ))}
          {glass.sparks.map((spark, i) => (
            <rect
              key={i}
              x={spark.x}
              y={spark.y}
              width={spark.size}
              height={spark.size * 0.6}
              className="glass-spark"
              style={{ "--dx": `${spark.dx.toFixed(0)}px`, "--dy": `${spark.dy.toFixed(0)}px` } as CSSProperties}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
