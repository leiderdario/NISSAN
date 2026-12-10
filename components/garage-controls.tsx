"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GARAGE_CARS, GARAGE_COLORS } from "@/data/garage";
import { cn } from "@/lib/utils";

const SWIPE = 40; // px

const ARROW =
  "pointer-events-auto absolute top-[57%] z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-asphalt/70 text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-accent sm:h-14 sm:w-14";

interface GarageControlsProps {
  model: number;
  color: number;
  /** +1 brings the next model, -1 the previous one */
  onStep: (direction: 1 | -1) => void;
  onColor: (color: number) => void;
}

/** Video-game garage: big arrows change the model; the card under its name changes the paint. */
export function GarageControls({ model, color, onStep, onColor }: GarageControlsProps) {
  const swipeFrom = useRef<number | null>(null);
  const car = GARAGE_CARS[model];

  // Arrow keys work while the hero is on screen and nothing else has focus.
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (window.scrollY > window.innerHeight / 2 || e.target !== document.body) return;
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onStep]);

  return (
    <>
      <button type="button" aria-label="Previous model" onClick={() => onStep(-1)} data-cursor="link" className={cn(ARROW, "left-2 sm:left-7")}>
        <ChevronLeft size={28} aria-hidden />
      </button>
      <button type="button" aria-label="Next model" onClick={() => onStep(1)} data-cursor="link" className={cn(ARROW, "right-2 sm:right-7")}>
        <ChevronRight size={28} aria-hidden />
      </button>
      <div
        onPointerDown={(e) => (swipeFrom.current = e.clientX)}
        onPointerUp={(e) => {
          const moved = swipeFrom.current === null ? 0 : e.clientX - swipeFrom.current;
          swipeFrom.current = null;
          if (Math.abs(moved) > SWIPE) onStep(moved < 0 ? 1 : -1);
        }}
        className="pointer-events-auto absolute left-1/2 top-[22%] z-10 flex -translate-x-1/2 touch-pan-y select-none flex-col items-center gap-1.5 whitespace-nowrap rounded-2xl border border-white/20 bg-asphalt/70 px-5 py-2 text-white backdrop-blur-sm lg:left-auto lg:right-7 lg:top-[29%] lg:w-[215px] lg:translate-x-0 lg:items-start lg:rounded-xl lg:border-l-4 lg:border-l-accent lg:px-4 lg:py-3"
      >
        <div aria-live="polite">
          <p className="text-center font-display text-[21px] font-bold uppercase leading-none lg:text-left lg:text-[25px]">
            Nissan {car.name}
          </p>
          <p className="mt-1 hidden text-[13px] text-white/75 lg:block">
            {car.msrpFrom ? (
              <>
                New from <strong className="text-white">${car.msrpFrom.toLocaleString("en-US")}</strong> MSRP
              </>
            ) : (
              <>{car.year} model shown · ask me</>
            )}
          </p>
        </div>
        <div className="flex gap-1.5" aria-hidden>
          {GARAGE_CARS.map((c, i) => (
            <span key={c.name} className={cn("h-1 rounded-full transition-all", i === model ? "w-6 bg-accent" : "w-3 bg-white/35")} />
          ))}
        </div>
        <p className="hidden font-display text-[15px] font-semibold uppercase tracking-wide lg:mt-1.5 lg:block">
          {GARAGE_COLORS[color].name}
        </p>
        <div className="flex gap-2">
          {GARAGE_COLORS.map((c, i) => (
            <button
              key={c.name}
              type="button"
              aria-label={c.name}
              aria-pressed={i === color}
              onClick={() => onColor(i)}
              data-cursor="link"
              className={cn("h-6 w-6 cursor-pointer rounded-full border-2 transition-transform", i === color ? "scale-110 border-white" : "border-white/30 hover:scale-110")}
              style={{ backgroundColor: c.paint }}
            />
          ))}
        </div>
      </div>
    </>
  );
}
