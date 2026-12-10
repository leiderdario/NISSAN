"use client";

import { Star } from "lucide-react";
import { TESTIMONIALS } from "@/config/consultant";
import { useT } from "@/lib/lang";
import { cn } from "@/lib/utils";

function Stars({ count }: { count: number }) {
  const t = useT();
  return (
    <div role="img" aria-label={t(`${count} out of 5 stars`, `${count} de 5 estrellas`)} className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={18} className={cn(n <= count ? "fill-lane text-lane" : "fill-white/15 text-white/15")} />
      ))}
    </div>
  );
}

export function Testimonials() {
  const t = useT();
  if (TESTIMONIALS.length === 0) return null;

  return (
    <section id="reviews" className="border-t-4 border-accent bg-asphalt-2 py-20 text-white">
      <div className="wrap">
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-lane">{t("Reviews", "Reseñas")}</p>
        <h2 className="mt-3 text-[clamp(34px,4.4vw,56px)]">{t("What my customers say", "Lo que dicen mis clientes")}</h2>
        {/* Móvil: carrusel deslizable. Desde sm: grid. */}
        <ul
          tabIndex={0}
          aria-label={t("Customer reviews", "Reseñas de clientes")}
          className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4"
        >
          {TESTIMONIALS.map((review) => (
            <li key={review.name} className="flex w-[82%] shrink-0 snap-start flex-col gap-4 rounded-lg border border-white/10 bg-asphalt p-6 sm:w-auto">
              <Stars count={review.stars} />
              <blockquote className="flex-1 text-[16px] leading-relaxed">“{review.text}”</blockquote>
              <div className="border-t border-white/10 pt-3">
                <p className="font-display text-[20px] font-bold uppercase leading-none">{review.name}</p>
                <p className="mt-1 text-[13px] text-white/60">{review.car}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
