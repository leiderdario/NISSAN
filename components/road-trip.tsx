"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { TrafficLight } from "@/components/traffic-light";
import { isGreen, roadMetrics, roadPath, type Side } from "@/lib/road-path";

const CAR_AT = 0.55; // the little car rides this far down the screen
// A traffic light where the road enters each section: [section, px below its top edge].
// The inventory one sits lower, clear of its sticky tab bar and far enough from the start to begin red.
const LIGHTS: [string, number][] = [["#inventory", 360], ["#how-it-works", 60], ["#reviews", 60], ["#contact", 60]];

interface Layout {
  width: number;
  height: number;
  startY: number;
  endY: number;
  lightYs: number[];
}

/**
 * A road down the whole page with a small Nissan driving it as the visitor scrolls, so they can see how
 * far is left. It starts under [data-road-start] and parks at [data-road-end].
 */
export function RoadTrip({ children }: { children: ReactNode }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const road = useRef<SVGPathElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const car = useRef<SVGGElement>(null);
  const lightNodes = useRef<(SVGGElement | null)[]>([]);
  const [lights, setLights] = useState<{ x: number; y: number }[]>([]);
  const [layout, setLayout] = useState<Layout | null>(null);
  // New cars: the road runs down the right. Used cars: down the left.
  const [side, setSide] = useState<Side>("right");

  useEffect(() => {
    const handlePanel = (e: Event) => setSide((e as CustomEvent<string>).detail === "used" ? "left" : "right");
    window.addEventListener("panel-changed", handlePanel);
    return () => window.removeEventListener("panel-changed", handlePanel);
  }, []);

  useEffect(() => {
    const box = wrapper.current;
    if (!box) return;
    const measure = () => {
      const start = box.querySelector("[data-road-start]");
      const end = box.querySelector("[data-road-end]");
      if (!start || !end) return;
      const top = box.getBoundingClientRect().top;
      setLayout({
        width: box.clientWidth,
        height: box.offsetHeight,
        startY: start.getBoundingClientRect().top - top,
        endY: end.getBoundingClientRect().top - top,
        lightYs: LIGHTS.flatMap(([id, offset]) => {
          const section = box.querySelector(id);
          return section ? [section.getBoundingClientRect().top - top + offset] : [];
        }),
      });
    };
    // Filtering the inventory changes the page height, which moves the end of the road.
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const d = layout && roadPath({ ...layout, side });

  useEffect(() => {
    const box = wrapper.current;
    const path = road.current;
    if (!box || !path || !layout) return;
    const length = path.getTotalLength();
    // The road only goes down, so the distance to any height can be found by halving.
    const distanceAt = (y: number) => {
      let low = 0;
      let high = length;
      for (let i = 0; i < 18; i++) {
        const mid = (low + high) / 2;
        if (path.getPointAtLength(mid).y < y) low = mid;
        else high = mid;
      }
      return low;
    };
    setLights(layout.lightYs.map((y) => ({ x: path.getPointAtLength(distanceAt(y)).x, y })));
    let frame = 0;
    const drive = () => {
      frame = 0;
      const low = distanceAt(window.innerHeight * CAR_AT - box.getBoundingClientRect().top);
      const here = path.getPointAtLength(low);
      const ahead = path.getPointAtLength(Math.min(length, low + 4));
      const behind = path.getPointAtLength(Math.max(0, low - 4));
      const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI - 90;
      const scale = roadMetrics(layout.width).roadWidth / 30;
      car.current?.setAttribute("transform", `translate(${here.x} ${here.y}) rotate(${angle}) scale(${scale})`);
      trail.current?.setAttribute("stroke-dasharray", `${low} ${length}`);
      layout.lightYs.forEach((y, i) => lightNodes.current[i]?.setAttribute("data-go", String(isGreen(here.y, y))));
    };
    const schedule = () => (frame ||= requestAnimationFrame(drive));
    drive();
    schedule(); // once more after the lights are on the page, so each starts with the right color
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [layout, d]);

  const roadWidth = layout ? roadMetrics(layout.width).roadWidth : 0;

  return (
    <div ref={wrapper} className="relative">
      {children}
      {layout && d && (
        <svg aria-hidden width={layout.width} height={layout.height} className="pointer-events-none absolute left-0 top-0 z-30">
          <path d={d} fill="none" stroke="#e8e6df" strokeWidth={roadWidth} strokeLinecap="round" />
          <path ref={road} d={d} fill="none" stroke="var(--color-asphalt-2)" strokeWidth={roadWidth - 4} strokeLinecap="round" />
          <path d={d} fill="none" stroke="var(--color-lane)" strokeWidth={2} strokeDasharray="10 12" />
          {/* The way already driven. */}
          <path ref={trail} d={d} fill="none" stroke="var(--color-accent)" strokeWidth={Math.max(4, roadWidth * 0.2)} strokeLinecap="round" />
          {lights.map((light, i) => (
            <TrafficLight
              key={i}
              {...light}
              roadWidth={roadWidth}
              outward={side === "left" ? -1 : 1}
              pageWidth={layout.width}
              ref={(node) => {
                lightNodes.current[i] = node;
              }}
            />
          ))}
          <g ref={car}>
            <TopViewCar />
          </g>
        </svg>
      )}
    </div>
  );
}

/** A small red Nissan SUV seen from above, nose down (the way it drives). Own drawing, no official logo. */
function TopViewCar() {
  return (
    <g style={{ filter: "drop-shadow(0 3px 3px rgb(0 0 0 / 0.5))" }}>
      {[-13.5, 9.5].map((x) => [-17, 9].map((y) => <rect key={`${x}${y}`} x={x} y={y} width="4" height="10" rx="1.5" fill="#0b0b0c" />))}
      <path d="M-8 -25 Q0 -27.5 8 -25 Q12 -22 12 -14 L12 16 Q11 24 6 26 Q0 28 -6 26 Q-11 24 -12 16 L-12 -14 Q-12 -22 -8 -25Z" fill="#b4081f" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.8" />
      {/* mirrors */}
      <path d="M-12 7 l-4 3 v2.5 l4 -1.5Z M12 7 l4 3 v2.5 l-4 -1.5Z" fill="#b4081f" />
      {/* windshield (front), roof, rear window */}
      <path d="M-9.5 8 Q0 5 9.5 8 L8 15 Q0 13 -8 15Z" fill="#121a24" />
      <rect x="-8.5" y="-14" width="17" height="21" rx="3" fill="#8f0618" />
      <path d="M-8 -21 Q0 -23 8 -21 L8.5 -15.5 Q0 -17 -8.5 -15.5Z" fill="#121a24" />
      <text transform="translate(0 -3.5) rotate(90)" textAnchor="middle" dominantBaseline="central" fontSize="5.6" fontWeight="800" letterSpacing="0.6" fill="#fff">
        NISSAN
      </text>
      {/* headlights and tail lights */}
      <path d="M-9.5 23 l4 2 M9.5 23 l-4 2" stroke="#eaf4ff" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M-9 -23.5 l3.5 -1 M9 -23.5 l-3.5 -1" stroke="#ff5a4d" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}
