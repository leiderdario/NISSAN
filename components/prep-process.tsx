"use client";

import { PROCESS_STAGES } from "@/data/process-stages";
import { useT } from "@/lib/lang";

export function PrepProcess() {
  const t = useT();
  return (
    <section id="how-it-works" className="bg-asphalt py-20 text-white [background-image:linear-gradient(rgb(29_30_32/0.9),rgb(29_30_32/0.9)),url(/textures/asphalt-color.jpg)] [background-size:auto,380px]">
      <div className="wrap">
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-lane">{t("How it works", "Cómo funciona")}</p>
        <h2 className="mt-3 text-[clamp(34px,4.4vw,56px)]">{t("Buying with me is this easy.", "Así de fácil es comprar conmigo.")}</h2>
        <p className="mt-3 text-[16px] text-white/70">{t("Five simple steps, with one person helping you through all of them.", "Cinco pasos sencillos, con una sola persona ayudándote en todos.")}</p>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {PROCESS_STAGES.map((s) => (
            <li key={s.key} className="relative overflow-hidden rounded-lg border border-white/10 bg-asphalt-2 p-5 pt-6">
              <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-accent" />
              <span className="font-display text-[56px] font-bold leading-none text-[#ff3d5e]">{s.index}</span>
              <p className="mt-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/55">{t(...s.tag)}</p>
              <h3 className="mt-1 text-[23px]">{t(...s.title)}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-white/70">{t(...s.description)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
