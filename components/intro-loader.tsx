"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SITE } from "@/lib/site";

const SPOKES = [0, 72, 144, 216, 288];

/** A tire with a five-spoke silver rim, seen from the side. */
function Wheel() {
  return (
    <svg viewBox="-28 -28 56 56" className="loader-tire absolute bottom-0 left-0 h-14 w-14 drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)]">
      <defs>
        <radialGradient id="rim" cx="0.4" cy="0.35">
          <stop offset="0" stopColor="#f4f6f8" />
          <stop offset="0.7" stopColor="#a9afb6" />
          <stop offset="1" stopColor="#5d636a" />
        </radialGradient>
      </defs>
      <circle r="27" fill="#141414" />
      {/* tread blocks around the edge */}
      <circle r="25.5" fill="none" stroke="#2c2c2c" strokeWidth="3" strokeDasharray="3 2.4" />
      <circle r="18.5" fill="#0c0c0c" />
      <circle r="17" fill="url(#rim)" />
      <circle r="13" fill="#2a2d31" />
      {SPOKES.map((angle) => (
        <path key={angle} d="M-2.6 -4 L-3.6 -15.5 L3.6 -15.5 L2.6 -4 Z" fill="url(#rim)" transform={`rotate(${angle})`} />
      ))}
      <circle r="5" fill="url(#rim)" stroke="#5d636a" strokeWidth="0.8" />
      <circle r="1.6" fill="#2a2d31" />
    </svg>
  );
}

const MIN_SHOW = 900; // ms; a cached visit still gets a calm reveal instead of a flash
const MAX_WAIT = 12000; // ms; on a very slow phone the road shows and the car drives in when it arrives
const BACKDROP_FADE = 700; // ms
// The loader's NISSAN flies onto the one in the sky, then hands over to it with a short crossfade.
const FLIGHT = 900; // ms
const HANDOVER = 350; // ms
const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

interface Flight {
  x: number;
  y: number;
  scale: number;
}

/** The box of the letters themselves: the sky's NISSAN element spans the whole width. */
function textBox(element: Element) {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
}

/** How to move and scale `from` so its letters land exactly on `to`'s. */
function flightTo(from: Element, to: Element): Flight {
  const a = textBox(from);
  const b = textBox(to);
  return {
    x: b.left + b.width / 2 - (a.left + a.width / 2),
    y: b.top + b.height / 2 - (a.top + a.height / 2),
    scale: b.width / a.width,
  };
}

type Phase = "loading" | "leaving" | "gone";

/** Covers the hero until the whole landscape is drawn, then lifts and calls onReveal. */
export function IntroLoader({ isSceneReady, onReveal }: { isSceneReady: boolean; onReveal: () => void }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [isPageReady, setPageReady] = useState(false);
  const [isTimeUp, setTimeUp] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);
  const word = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    // The intro is at the top of the page, so a reload starts there.
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    document.documentElement.style.overflow = "hidden";

    let isCancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      if (timer !== undefined || document.visibilityState !== "visible") return;
      const images = [...document.querySelectorAll<HTMLImageElement>("#top img")];
      Promise.all([
        ...images.map((img) => img.decode().catch(() => undefined)), // a broken image must not block the page
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, MIN_SHOW)),
      ]).then(() => !isCancelled && setPageReady(true));
      timer = setTimeout(() => setTimeUp(true), MAX_WAIT);
    };
    // A page loaded out of sight (a background tab, the browser preloading it, the visitor in another app)
    // must not spend the intro unseen: the 3D is paused there while timers keep running.
    start();
    document.addEventListener("visibilitychange", start);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", start);
      document.documentElement.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (phase !== "loading" || !isPageReady || !(isSceneReady || isTimeUp)) return;
    const target = document.querySelector("[data-nissan-target]");
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (word.current && target && !isCalm) setFlight(flightTo(word.current, target));
    setPhase("leaving");
    onReveal();
    document.documentElement.style.overflow = "";
  }, [phase, isPageReady, isSceneReady, isTimeUp, onReveal]);

  // Its own effect: the one above re-runs when the phase changes, which would cancel these timers.
  useEffect(() => {
    if (phase !== "leaving") return;
    const target = document.querySelector<HTMLElement>("[data-nissan-target]");
    // The sky stays clear while the word travels; it appears under the word the instant it lands.
    const land = setTimeout(() => target?.style.setProperty("visibility", "visible"), flight ? FLIGHT : 0);
    const timer = setTimeout(() => setPhase("gone"), FLIGHT + HANDOVER);
    return () => {
      clearTimeout(land);
      clearTimeout(timer);
    };
  }, [phase, flight]);

  if (phase === "gone") return null;
  const isLeaving = phase === "leaving";
  const wordStyle: CSSProperties | undefined = flight
    ? {
        transform: `translate(${flight.x}px, ${flight.y}px) scale(${flight.scale})`,
        opacity: 0,
        transition: `transform ${FLIGHT}ms ${EASE}, opacity ${HANDOVER}ms ease ${FLIGHT - 50}ms`,
      }
    : isLeaving
      ? { opacity: 0, transition: `opacity ${BACKDROP_FADE}ms ${EASE}` }
      : undefined;

  return (
    <div id="intro-loader" role="status" data-lenis-prevent className={`fixed inset-0 z-[600] ${isLeaving ? "pointer-events-none" : ""}`}>
      {/* Without JavaScript nothing would ever lift the cover. */}
      <noscript>
        <style>{"#intro-loader{display:none}[data-nissan-target]{visibility:visible!important}"}</style>
      </noscript>
      <div
        style={{ transition: `opacity ${BACKDROP_FADE}ms ${EASE}` }}
        className={`absolute inset-0 bg-[#17191c] bg-[radial-gradient(ellipse_at_center,rgb(10_12_15/0.35),rgb(5_6_8/0.92)_75%),url(/textures/asphalt-color.jpg)] bg-[length:auto,280px] ${
          isLeaving ? "opacity-0" : "opacity-100"
        }`}
      />
      <div className="relative flex h-full flex-col items-center justify-center">
        {/* Same type and leading as the sky's NISSAN, so the two match exactly when they meet. */}
        <p
          ref={word}
          aria-hidden
          style={wordStyle}
          className="nissan-shine w-fit select-none font-serif text-[clamp(56px,13vw,150px)] font-semibold leading-[0.8] tracking-[-0.02em]"
        >
          NISSAN
        </p>
        <div
          style={{ transition: `opacity 300ms ${EASE}` }}
          className={`flex flex-col items-center ${isLeaving ? "opacity-0" : "opacity-100"}`}
        >
          <p className="mt-5 font-mono text-[11px] font-bold uppercase tracking-[0.3em] text-white/70">
            {SITE.dealer}
          </p>
          {/* The progress line: a wheel rolls across the asphalt, leaving its tread marks behind. */}
          <div aria-hidden className="loader-pass relative mt-9 h-14 w-[260px]">
            <div className="loader-trail absolute bottom-[3px] left-2 h-3 rounded-sm bg-[repeating-linear-gradient(90deg,rgb(0_0_0/0.78)_0_5px,rgb(0_0_0/0.3)_5px_9px)] [mask-image:linear-gradient(to_right,transparent,#000_35%)]" />
            <Wheel />
          </div>
        </div>
        <span className="sr-only">Loading · Cargando</span>
      </div>
    </div>
  );
}
