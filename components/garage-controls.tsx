"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { GARAGE_CARS, GARAGE_COLORS } from "@/data/garage";
import { useT } from "@/lib/lang";
import { cn } from "@/lib/utils";

const SWIPE = 40; // px

const ARROW =
  "pointer-events-auto absolute top-[57%] z-[16] flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-asphalt/70 text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-accent lg:h-14 lg:w-14 portrait:bottom-[104px] portrait:top-auto portrait:h-11 portrait:w-11 portrait:translate-y-0";

interface GarageControlsProps {
  model: number;
  color: number;
  /** +1 brings the next model, -1 the previous one */
  onStep: (direction: 1 | -1) => void;
  onColor: (color: number) => void;
  /** turns the car a quarter turn */
  onTurn: () => void;
}

/** Video-game garage: big arrows change the model; the card under its name changes the paint. */
export function GarageControls({ model, color, onStep, onColor, onTurn }: GarageControlsProps) {
  const swipeFrom = useRef<number | null>(null);
  const car = GARAGE_CARS[model];
  const t = useT();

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
      <button type="button" aria-label={t("Previous model", "Modelo anterior")} onClick={() => onStep(-1)} data-cursor="link" className={cn(ARROW, "left-7 portrait:left-[max(16px,calc(50%-220px))] short:left-[34%]")}>
        <ChevronLeft size={28} aria-hidden />
      </button>
      <button type="button" aria-label={t("Next model", "Modelo siguiente")} onClick={() => onStep(1)} data-cursor="link" className={cn(ARROW, "right-7 portrait:right-[max(16px,calc(50%-220px))] short:right-[31%]")}>
        <ChevronRight size={28} aria-hidden />
      </button>
      <div
        onPointerDown={(e) => (swipeFrom.current = e.clientX)}
        onPointerUp={(e) => {
          const moved = swipeFrom.current === null ? 0 : e.clientX - swipeFrom.current;
          swipeFrom.current = null;
          if (Math.abs(moved) > SWIPE) onStep(moved < 0 ? 1 : -1);
        }}
        className="pointer-events-auto absolute right-7 top-[29%] z-[16] flex w-[262px] touch-pan-y select-none flex-col items-start gap-1.5 whitespace-nowrap rounded-xl border border-l-4 border-white/20 border-l-accent bg-asphalt/70 px-4 py-3 text-white backdrop-blur-sm max-lg:w-[226px] portrait:inset-x-[max(68px,calc(50%-168px))] portrait:bottom-[84px] portrait:top-auto portrait:w-auto portrait:items-stretch portrait:gap-2 portrait:border-l portrait:border-l-white/20 portrait:px-3 portrait:py-2 short:right-3 short:top-[calc(var(--nav-h)+8px)]"
      >
        <div className="flex w-full items-center justify-between gap-2">
          <p aria-live="polite" className="font-display text-[21px] font-bold uppercase leading-none lg:text-[25px]">
            Nissan {car.name}
          </p>
          <button
            type="button"
            aria-label={t("Turn the car, 360 degrees", "Girar el auto, 360 grados")}
            onClick={onTurn}
            data-cursor="link"
            className="flex h-8 cursor-pointer items-center gap-1 rounded-full border border-white/40 px-2.5 text-[12px] font-bold hover:border-white hover:bg-accent"
          >
            <RotateCw size={13} aria-hidden />
            360°
          </button>
        </div>
        <p className="text-[13px] text-white/75 portrait:hidden short:hidden">{t(`${car.year} model shown · ask me`, `Modelo ${car.year} · pregúntame`)}</p>
        <div className="flex gap-1.5 portrait:hidden" aria-hidden>
          {GARAGE_CARS.map((c, i) => (
            <span key={c.name} className={cn("h-1 rounded-full transition-all", i === model ? "w-6 bg-accent" : "w-3 bg-white/35")} />
          ))}
        </div>
        <p className="mt-1.5 font-display text-[15px] font-semibold uppercase tracking-wide portrait:hidden short:hidden">
          {t(GARAGE_COLORS[color].name, GARAGE_COLORS[color].es)}
        </p>
        <div className="flex gap-2 portrait:justify-between">
          {GARAGE_COLORS.map((c, i) => (
            <button
              key={c.name}
              type="button"
              aria-label={t(c.name, c.es)}
              aria-pressed={i === color}
              onClick={() => onColor(i)}
              data-cursor="link"
              className={cn("h-8 w-8 cursor-pointer rounded-full border-2 transition-transform", i === color ? "scale-110 border-white" : "border-white/30 hover:scale-110")}
              style={{ backgroundColor: c.paint }}
            />
          ))}
        </div>
      </div>
    </>
  );
}
