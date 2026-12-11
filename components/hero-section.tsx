"use client";

import dynamic from "next/dynamic";
import { Fragment, useCallback, useState } from "react";
import Image from "next/image";
import { preload } from "react-dom";
import { MessageCircle, Smartphone } from "lucide-react";
import { IntroLoader } from "@/components/intro-loader";
import { Landscape } from "@/components/landscape";
import { Button } from "@/components/ui/button";
import { GARAGE_CARS } from "@/data/garage";
import { useT } from "@/lib/lang";
import { CTA, HELLO, ROLE, SITE, SMS_URL, whatsappUrl } from "@/lib/site";

// Shown only where the 3D car cannot load.
const HERO_PHOTO = "https://di-enrollment-api.s3.amazonaws.com/nissan/model-row/rogue.png";
const BIG_TEXT = "pointer-events-none select-none text-center font-serif leading-[0.95]";

// The three.js canvas only exists on the client.
const CarViewer = dynamic(
  () => import("@/components/car-viewer").then((m) => m.CarViewer),
  { ssr: false }
);

export function HeroSection({ model }: { model?: string }) {
  // Starts downloading the car with the page instead of after the 3D code has loaded.
  if (model) preload(model, { as: "fetch", crossOrigin: "anonymous" });
  const t = useT();
  const [isSceneReady, setSceneReady] = useState(!model);
  const [isRevealed, setRevealed] = useState(false);
  const markSceneReady = useCallback(() => setSceneReady(true), []);
  const reveal = useCallback(() => setRevealed(true), []);

  const photo = (
    <Image
      src={HERO_PHOTO}
      alt="Nissan Rogue"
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
            {t(...ROLE)} · {SITE.dealer}
          </p>
          <h1 className={`${BIG_TEXT} text-[clamp(40px,4.6vw,64px)]`}>
            {t("Your next Nissan", "Tu próximo Nissan")}
          </h1>
        </div>
        <div className="pointer-events-none relative z-20 text-bg [text-shadow:0_1px_8px_rgba(0,0,0,0.75)]">
          <p className={`${BIG_TEXT} text-[clamp(26px,3.6vw,52px)]`}>
            {t("without the runaround.", "sin rodeos ni pérdida de tiempo.")}
          </p>
          {/* Phones already show the role above the headline. */}
          <p className="mt-2 hidden text-center text-[15px] font-semibold sm:block">
            {t(...ROLE)} {t("at", "en")} {SITE.dealer} ({t("English & Spanish", "inglés y español")})
            <span> · {t("VIP appointments & personalized videos", "Citas VIP y videos personalizados")}</span>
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

      <div className="relative z-20 flex h-[260px] flex-col items-center justify-center gap-3 px-4 pb-12 sm:h-[130px] sm:pb-0">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button asChild variant="whatsapp" className="px-9 py-[17px] text-[14px]">
            <a href={whatsappUrl(t(...HELLO))} target="_blank" rel="noopener noreferrer" data-cursor="link">
              <MessageCircle size={19} />
              {t(...CTA)}
            </a>
          </Button>
          <a href={SMS_URL} data-cursor="link" className="flex items-center gap-2 rounded-full border border-white/70 bg-asphalt/60 px-6 py-3 text-[13px] font-bold uppercase tracking-wide text-white hover:bg-asphalt">
            <Smartphone size={17} aria-hidden />
            {t("Send me a text", "Mándame un SMS")}
          </a>
        </div>
        {model && (
          <p className="px-16 text-center text-[10px] uppercase tracking-[0.14em] text-bg/80 sm:px-0">
            {/* Credits required by the Attribution licenses of the models and the photo. */}
            {t("3D models (adapted, CC BY 4.0):", "Modelos 3D (adaptados, CC BY 4.0):")}{" "}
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
              {t("Photo by Corey Leopold, CC BY 2.0", "Foto de Corey Leopold, CC BY 2.0")}
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
