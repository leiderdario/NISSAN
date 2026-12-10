"use client";

// Holiday dressing for the contact section only (December 2026).
// To take it down after the season: remove its uses in contact-section.tsx, this file,
// and the "Christmas" block in globals.css.
import { Gift } from "lucide-react";
import { useT } from "@/lib/lang";
import { cn } from "@/lib/utils";

const FLAKES = 34;
const BULBS = 24;
const BULB_COLORS = ["#ff3b4e", "#ffd23f", "#35d07f", "#4fa8ff"];

/** Snow drifting over the section. Positions are fixed math so server and browser draw the same. */
export function Snowfall() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {Array.from({ length: FLAKES }, (_, i) => (
        <div key={i} className="snow-fall absolute inset-0" style={{ animationDuration: `${14 + (i % 7) * 2}s`, animationDelay: `-${(i * 5.3) % 26}s` }}>
          <span
            className="snow-sway absolute leading-none text-white"
            style={{
              left: `${(i * 37) % 100}%`,
              top: `${(i * 61) % 97}%`,
              fontSize: 9 + ((i * 7) % 14),
              opacity: 0.45 + (i % 4) * 0.15,
              animationDelay: `-${i % 5}s`,
            }}
          >
            {i % 3 === 0 ? "❅" : i % 3 === 1 ? "❄" : "•"}
          </span>
        </div>
      ))}
    </div>
  );
}

/** A Santa hat to hang on a corner; place and tilt it with className. */
export function SantaHat({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 80" className={cn("pointer-events-none absolute z-10 w-16 drop-shadow-[0_4px_6px_rgb(0_0_0/0.4)]", className)}>
      <path d="M12 60C20 30 38 8 58 10c18 2 28 18 32 36l-10 2c-4-10-9-16-16-18 6 10 8 20 8 30Z" fill="#d3102f" />
      <path d="M58 10c-10 8-16 26-16 50H12C20 30 38 8 58 10Z" fill="#a80a24" />
      <rect x="4" y="56" width="76" height="18" rx="9" fill="#fff" />
      <circle cx="86" cy="52" r="11" fill="#fff" />
    </svg>
  );
}

/** Snow settled on top of a sign or card, with a few drips. */
export function SnowCap({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 300 24" preserveAspectRatio="none" className={cn("pointer-events-none absolute inset-x-0 z-[5] h-6 w-full", className)}>
      <path
        fill="#f4f9ff"
        d="M4 10C4 4 14 2 30 4S60 0 90 3s50-3 85 0 50-2 75 1 46-1 46 7c0 5-8 3-14 2s-6 10-13 10-4-10-13-9-22 2-32 1-6 7-12 7-5-8-14-8-35 3-50 1-8 11-15 11-6-10-14-11-26 2-36 1-6 7-12 7-6-9-14-9-24 4-34 2-24 1-24-5Z"
      />
    </svg>
  );
}

/** A strand of twinkling lights, sagging between hooks. */
export function StringLights() {
  return (
    <div aria-hidden className="pointer-events-none flex justify-between border-t border-white/30 px-1">
      {Array.from({ length: BULBS }, (_, i) => (
        <span
          key={i}
          className={cn("twinkle h-4 w-2.5 rounded-[50%_50%_50%_50%/35%_35%_65%_65%]", i >= BULBS / 2 && "max-sm:hidden")}
          style={{
            marginTop: [0, 5, 8, 5][i % 4],
            backgroundColor: BULB_COLORS[i % BULB_COLORS.length],
            boxShadow: `0 0 12px 2px ${BULB_COLORS[i % BULB_COLORS.length]}`,
            animationDelay: `-${(i % 3) * 0.6}s`,
          }}
        />
      ))}
    </div>
  );
}

/** A decorated tree with presents under it. */
export function ChristmasTree({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 140" className={cn("pointer-events-none w-24", className)}>
      <rect x="43" y="108" width="14" height="18" fill="#6b4226" />
      <path d="M50 18 76 56H64l22 30H70l24 30H6l24-30H14l22-30H24Z" fill="#14804a" />
      <path d="m50 2 4 9 10 1-8 7 3 10-9-5-9 5 3-10-8-7 10-1Z" fill="#f2c230" />
      {[[44, 40, 0], [58, 52, 1], [36, 70, 2], [62, 76, 3], [48, 92, 1], [28, 104, 0], [70, 104, 2]].map(([x, y, c]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" fill={BULB_COLORS[c]} className="twinkle" style={{ animationDelay: `-${c * 0.5}s` }} />
      ))}
      <path d="M8 118h26v20H8zM70 122h22v16H70z" fill="#d3102f" />
      <path d="M19 118h4v20h-4zM79 122h4v16h-4z" fill="#f2c230" />
    </svg>
  );
}

export function HolidayGreeting() {
  const t = useT();
  return (
    <div className="mb-8 text-center">
      <p className="font-serif text-[clamp(38px,6.5vw,72px)] italic leading-tight text-white [text-shadow:0_0_22px_rgb(255_60_80/0.75)]">
        {t("Merry Christmas!", "¡Feliz Navidad!")}
      </p>
      <p className="mt-1 text-balance text-[15px] font-semibold text-lane">
        <Gift size={18} aria-hidden className="mr-2 inline align-[-3px]" />
        {t("The best gift this year might have four wheels.", "El mejor regalo del año puede tener cuatro ruedas.")}
      </p>
    </div>
  );
}

/** A gift tag hanging from a card. */
export function GiftTag({ className }: { className?: string }) {
  const t = useT();
  return (
    <p
      className={cn(
        "pointer-events-none absolute z-10 rounded-r-md rounded-l-2xl border-2 border-dashed border-[#a80a24] bg-[#fff4d6] py-1.5 pl-6 pr-3 font-serif text-[13px] italic leading-snug text-[#7a0719] shadow-lg before:absolute before:left-2 before:top-1/2 before:h-2 before:w-2 before:-translate-y-1/2 before:rounded-full before:bg-[#a80a24]",
        className
      )}
    >
      {t("To: You", "Para: ti")}
      <br />
      {t("From: Santa & me", "De: Santa y yo")}
    </p>
  );
}
