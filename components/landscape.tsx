import type { CSSProperties } from "react";

// Sky and mountains as plain images, so they show up with the page, long before the 3D loads.
// Photo: "Eastern Sierra Nevada" by Corey Leopold, CC BY 2.0 (cropped and cut in two layers)
// https://commons.wikimedia.org/wiki/File:Eastern_Sierra_Nevada.jpg

// --horizon mirrors the camera framing in car-viewer.tsx (CAR_BOTTOM, CAMERA_HEIGHT, CAR_SCREEN_*).
// --land is the photo's height, never so small that it stops covering the width (it is 6.15:1).
const VARS = {
  "--horizon": "calc(76cqh - 0.47 * min(60cqh, 77.8cqw))",
  "--land": "max(32cqh, 16.3cqw)",
} as CSSProperties;

const PHOTO = "absolute left-1/2 h-[var(--land)] w-auto max-w-none -translate-x-1/2 top-[calc(var(--horizon)-0.92*var(--land))]";

export function Landscape() {
  return (
    <div aria-hidden style={VARS} className="pointer-events-none absolute inset-0 z-0 overflow-hidden [container-type:size]">
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#1c4f91,#3f78b8_calc(var(--horizon)-0.9*var(--land)),#84a4cf_var(--horizon))]" />
      <img src="/scene/sky.webp" alt="" fetchPriority="high" className={`${PHOTO} [mask-image:linear-gradient(to_bottom,transparent,#000_40%)]`} />
      {/* The word sits between the sky and the mountains, so the peaks pass in front of it.
          Hidden until the loader's NISSAN lands on it and hands over (intro-loader.tsx). */}
      <p data-nissan-target className="nissan-shine invisible absolute inset-x-0 bottom-[calc(100cqh-var(--horizon)+0.56*var(--land))] select-none text-center font-serif text-[22vw] font-semibold leading-[0.8] tracking-[-0.02em] sm:bottom-[calc(100cqh-var(--horizon)+0.29*var(--land))] sm:text-[min(20vw,23svh)]">
        NISSAN
      </p>
      <img src="/scene/mountains.webp" alt="" fetchPriority="high" className={PHOTO} />
      {/* Meadow and road drawn in CSS until the 3D versions arrive on top. */}
      <div className="absolute inset-x-0 bottom-0 top-[var(--horizon)] bg-[#7a7358]">
        <div className="h-full w-full bg-[#3d3f42] [clip-path:polygon(49.5%_0,50.5%_0,125%_100%,-25%_100%)]" />
      </div>
    </div>
  );
}
