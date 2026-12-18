"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import Image from "next/image";
import { preload } from "react-dom";
import { MessageCircle, Smartphone } from "lucide-react";
import { IntroLoader } from "@/components/intro-loader";
import { Landscape } from "@/components/landscape";
import { Button } from "@/components/ui/button";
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
      className="hero-scene relative flex h-[100svh] min-h-[620px] flex-col overflow-hidden portrait:min-h-[560px] short:min-h-[320px]"
    >
      {/* A spacer, not padding: padding would shrink the cqh units .hero-scene measures with. */}
      <div aria-hidden className="h-[var(--nav-h)] shrink-0" />
      <IntroLoader isSceneReady={isSceneReady} onReveal={reveal} />
      <Landscape />

      {/* Wide screens: the words go under the car, leaving the sky to NISSAN. Upright: above it. Phone on its side: to its left. */}
      <div className="relative flex flex-1 flex-col items-center justify-end px-4 pb-2 portrait:justify-start portrait:pt-1 short:w-[34%] short:justify-start short:px-2 short:pt-[calc(8.4vw+4px)]">
        {/* Upright: centered in the sky between the menu bar and NISSAN. */}
        <div className="pointer-events-none z-20 text-center text-bg [text-shadow:0_2px_12px_rgba(6,24,48,0.75)] portrait:absolute portrait:inset-x-4 portrait:top-0 portrait:flex portrait:h-[calc(var(--word-bottom)-0.8*var(--word-size)-var(--nav-h))] portrait:flex-col portrait:justify-center">
          <p className="mb-1.5 hidden text-[11px] font-bold uppercase tracking-[0.14em] portrait:block">{t(...ROLE)}</p>
          <h1 className={`${BIG_TEXT} text-[clamp(40px,4.6vw,64px)] portrait:text-[clamp(32px,9vw,60px)] short:text-[3.4vw]`}>
            {t("Your next Nissan", "Tu próximo Nissan")}
          </h1>
          <p className={`${BIG_TEXT} text-[clamp(26px,3.6vw,52px)] portrait:mt-1 portrait:text-[clamp(19px,5.4vw,36px)] short:mt-1 short:text-[2.2vw]`}>
            {t("without the runaround.", "sin rodeos ni pérdida de tiempo.")}
          </p>
          {/* Upright screens already show the role above the headline. */}
          <p className="mt-2 text-[15px] font-semibold portrait:hidden short:hidden">
            {t(...ROLE)} {t("at", "en")} {SITE.dealer} ({t("English & Spanish", "inglés y español")})
            <span> · {t("VIP appointments & personalized videos", "Citas VIP y videos personalizados")}</span>
          </p>
        </div>
      </div>

      {/* No z-index here: the garage controls inside must come out above the darkening below. */}
      <div className="absolute inset-0">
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

      <div className="relative z-20 flex items-center justify-center gap-3 px-4 pb-9 pt-3 portrait:h-[84px] portrait:py-0 portrait:pb-3 short:pb-3 short:pt-0">
        <Button asChild variant="whatsapp" className="px-9 py-[17px] text-[14px] portrait:max-sm:flex-1 portrait:max-sm:px-3 portrait:max-sm:text-[13.5px] short:py-3.5">
          <a href={whatsappUrl(t(...HELLO))} target="_blank" rel="noopener noreferrer" data-cursor="link">
            <MessageCircle size={19} />
            {t(...CTA)}
          </a>
        </Button>
        <a
          href={SMS_URL}
          data-cursor="link"
          className="flex min-h-[46px] items-center gap-2 rounded-full border border-white/70 bg-asphalt/60 px-6 py-3 text-[13px] font-bold uppercase tracking-wide text-white hover:bg-asphalt portrait:max-sm:h-[54px] portrait:max-sm:w-[54px] portrait:max-sm:justify-center portrait:max-sm:px-0"
        >
          <Smartphone size={19} aria-hidden />
          <span className="portrait:max-sm:sr-only">{t("Send me a text", "Mándame un SMS")}</span>
        </a>
      </div>
    </section>
  );
}
