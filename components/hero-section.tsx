"use client";

import dynamic from "next/dynamic";
import { Fragment, useCallback, useState } from "react";
import Image from "next/image";
import { preload } from "react-dom";
import { MessageCircle } from "lucide-react";
import { IntroLoader } from "@/components/intro-loader";
import { Landscape } from "@/components/landscape";
import { Button } from "@/components/ui/button";
import { TRUST } from "@/config/consultant";
import { GARAGE_CARS } from "@/data/garage";
import { NEW_MODELS } from "@/data/vehicles";
import { CTA, SITE, whatsappUrl } from "@/lib/site";

const HERO_MODEL = NEW_MODELS[0];
const BIG_TEXT = "pointer-events-none select-none text-center font-serif leading-[0.95]";

// The three.js canvas only exists on the client.
const CarViewer = dynamic(
  () => import("@/components/car-viewer").then((m) => m.CarViewer),
  { ssr: false }
);

export function HeroSection({ model }: { model?: string }) {
  // Starts downloading the car with the page instead of after the 3D code has loaded.
  if (model) preload(model, { as: "fetch", crossOrigin: "anonymous" });
  const [isSceneReady, setSceneReady] = useState(!model);
  const [isRevealed, setRevealed] = useState(false);
  const markSceneReady = useCallback(() => setSceneReady(true), []);
  const reveal = useCallback(() => setRevealed(true), []);

  const photo = (
    <Image
      src={HERO_MODEL.image}
      alt={`Nissan ${HERO_MODEL.name}`}
      fill
      priority
      sizes="100vw"
      className="object-contain drop-shadow-[0_40px_35px_rgba(17,20,24,0.25)]"
    />
  );

  return (
    <section
      id="top"
      className="relative flex h-[100svh] min-h-[620px] flex-col overflow-hidden pt-[var(--nav-h)]"
    >
      <IntroLoader isSceneReady={isSceneReady} onReveal={reveal} />
      <Landscape />

      {/* From sm up the headline joins the tagline under the car, leaving the sky to the NISSAN word. */}
      <div className="relative flex flex-1 flex-col items-center justify-between px-4 pb-2 pt-4 sm:justify-end">
        <div className="pointer-events-none z-20 text-bg [text-shadow:0_2px_12px_rgba(6,24,48,0.65)]">
          <p className="mb-3 text-center font-mono sm:hidden text-[12px] font-bold uppercase tracking-[0.16em]">
            {SITE.role} · {SITE.dealer}
          </p>
          <h1 className={`${BIG_TEXT} text-[clamp(40px,4.6vw,64px)]`}>
            Your next Nissan
          </h1>
        </div>
        <div className="pointer-events-none relative z-20 text-bg [text-shadow:0_1px_8px_rgba(0,0,0,0.75)]">
          <p className={`${BIG_TEXT} text-[clamp(26px,3.6vw,52px)]`}>
            without the runaround.
          </p>
          <p className="mt-2 text-center text-[15px] font-semibold">
            ★ {TRUST.rating} · +{TRUST.families} families helped
          </p>
        </div>
      </div>

      {/* Car layer: above all the big text. */}
      <div className="absolute inset-0 z-10">
        {model ? (
          <div className="h-full w-full cursor-grab active:cursor-grabbing">
            <CarViewer
              isStarted={isRevealed}
              onReady={markSceneReady}
              fallback={<div className="relative mx-auto h-full w-[94%] max-w-[1100px]">{photo}</div>}
            />
          </div>
        ) : (
          <div className="relative mx-auto h-full w-[94%] max-w-[1100px]">
            {photo}
          </div>
        )}
      </div>

      {/* Darkens the near road like a lens vignette, so the lines on it never fight the text, and melts
          into the solid asphalt of the next section so the road carries on without a seam. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-[36%] bg-[linear-gradient(to_top,var(--color-asphalt),rgb(0_0_0/0.45)_14%,rgb(0_0_0/0.2)_55%,transparent)]" />

      <div className="relative z-20 flex h-[170px] flex-col items-center justify-center gap-3 px-4 pb-12 sm:h-[130px] sm:pb-0">
        <Button asChild variant="whatsapp" className="px-9 py-[17px] text-[14px]">
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" data-cursor="link">
            <MessageCircle size={19} />
            {CTA}
          </a>
        </Button>
        {model && (
          <p className="px-16 text-center text-[10px] uppercase tracking-[0.14em] text-bg/80 sm:px-0">
            {/* Credits required by the Attribution licenses of the models and the photo. */}
            3D models (adapted, CC BY 4.0):{" "}
            {GARAGE_CARS.map(({ name, credit }, i) => (
              <Fragment key={name}>
                {i > 0 && ", "}
                <a href={credit.url} target="_blank" rel="noopener noreferrer" className="underline">
                  {credit.author}
                </a>
              </Fragment>
            ))}
            {" · "}
            <a
              href="https://commons.wikimedia.org/wiki/File:Eastern_Sierra_Nevada.jpg"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Photo by Corey Leopold, CC BY 2.0
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
