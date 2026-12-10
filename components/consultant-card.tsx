import Image from "next/image";
import { CONSULTANT } from "@/config/consultant";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Avatar({ size, className }: { size: number; className?: string }) {
  const base = cn("shrink-0 rounded-full border border-border bg-surface", className);

  if (CONSULTANT.photo) {
    return (
      <Image
        src={CONSULTANT.photo}
        alt={CONSULTANT.name}
        width={size}
        height={size}
        className={cn(base, "object-cover")}
        style={{ width: size, height: size }}
      />
    );
  }

  const initials = CONSULTANT.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span
      aria-hidden
      className={cn(base, "flex items-center justify-center font-bold text-text-muted")}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials}
    </span>
  );
}

export function ConsultantCard() {
  return (
    // The hero's road carries on here: same asphalt, the double yellow line running down the middle.
    <section
      aria-label="Your sales consultant"
      className="relative border-b-4 border-white/85 bg-asphalt pb-14 pt-16 text-white [background-image:linear-gradient(var(--color-asphalt),rgb(29_30_32/0.86)_140px),url(/textures/asphalt-color.jpg)] [background-size:auto,380px]"
    >
      <div aria-hidden className="absolute inset-x-0 top-0 flex h-full justify-center gap-2.5 [mask-image:linear-gradient(transparent_8%,#000_45%,#000_70%,transparent)]">
        <span className="w-2 bg-lane/85" />
        <span className="w-2 bg-lane/85" />
      </div>
      {/* Where the page-long road begins (road-trip.tsx). */}
      <span data-road-start aria-hidden className="absolute bottom-3" />
      <div className="wrap relative">
        <div className="mx-auto flex max-w-[720px] flex-col items-center gap-5 rounded-2xl border border-white/10 bg-asphalt-2/90 p-6 text-center shadow-[0_18px_50px_rgb(0_0_0/0.45)] backdrop-blur-sm sm:flex-row sm:text-left">
          <Avatar size={112} />
          <div className="flex-1">
            <h2 className="text-[34px]">{CONSULTANT.name}</h2>
            <p className="mt-1 text-[15px] text-white/70">
              {SITE.role} at {SITE.dealer}
            </p>
            <p className="mt-3 text-[15px]">
              <strong>{CONSULTANT.yearsExperience}+ years</strong> of experience
              <span className="text-white/50"> · </span>
              {CONSULTANT.languages.join(" & ")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
