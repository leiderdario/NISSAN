"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Car, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { NewInventory } from "@/components/inventory-grid";
import { UsedInventory } from "@/components/used-inventory";
import { useT, type Text } from "@/lib/lang";
import { cn } from "@/lib/utils";

type Panel = "new" | "used";

const LABELS: Record<Panel, Text> = {
  new: ["New Cars", "Autos nuevos"],
  used: ["Used Cars", "Seminuevos"],
};

const PANELS = [
  { id: "new", icon: Sparkles },
  { id: "used", icon: Car },
] as const;

export function SplitExperience() {
  const [active, setActive] = useState<Panel>("new");
  const containerRef = useRef<HTMLDivElement>(null);
  const t = useT();

  function switchPanel(panel: Panel) {
    setActive(panel);
    history.replaceState(null, "", `#${panel}`);
    const element = containerRef.current;
    if (element) {
      const top = element.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }

  // The road down the page (road-trip.tsx) changes side with the tab.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("panel-changed", { detail: active }));
  }, [active]);

  // Header links and URL hashes (#new / #used) pick the tab.
  useEffect(() => {
    function onHash() {
      const hash = window.location.hash.slice(1);
      if (hash === "new" || hash === "used") setActive(hash);
    }
    function onSwitch(e: Event) {
      switchPanel((e as CustomEvent<Panel>).detail);
    }

    onHash();
    window.addEventListener("hashchange", onHash);
    window.addEventListener("switch-tab", onSwitch);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("switch-tab", onSwitch);
    };
  }, []);

  return (
    <div ref={containerRef} id="inventory" className="relative w-full bg-bg">
      <div className="sticky top-[var(--nav-h)] z-40 border-b border-white/10 bg-asphalt/95 px-4 py-3 backdrop-blur-md">
        <div className="wrap flex justify-center">
          <div className="inline-flex items-center rounded-full border border-white/15 bg-asphalt-2 p-1">
            {PANELS.map(({ id, icon: Icon }) => (
              <button
                key={id}
                onClick={() => switchPanel(id)}
                aria-pressed={active === id}
                className={cn(
                  "relative z-10 flex items-center gap-2 rounded-full px-5 py-2 text-[13.5px] font-medium tracking-wide transition-colors",
                  active === id ? "font-bold text-white" : "text-white/65 hover:text-white"
                )}
              >
                <Icon size={15} />
                {t(...LABELS[id])}
                {active === id && (
                  <motion.div
                    layoutId="active-pill-bg"
                    className="absolute inset-0 -z-10 rounded-full bg-accent shadow-md"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {active === "new" ? <NewInventory /> : <UsedInventory />}
      <SideSwitch active={active} container={containerRef} onSwitch={switchPanel} />
    </div>
  );
}

interface SideSwitchProps {
  active: Panel;
  container: React.RefObject<HTMLDivElement | null>;
  onSwitch: (panel: Panel) => void;
}

/** The extra button on the side while browsing cars: "Used Cars" waits on the right, "New Cars" on the left. */
function SideSwitch({ active, container, onSwitch }: SideSwitchProps) {
  const [isBrowsing, setBrowsing] = useState(false);
  const t = useT();

  useEffect(() => {
    if (!container.current) return;
    const observer = new IntersectionObserver(([entry]) => setBrowsing(entry.isIntersecting), { rootMargin: "-35% 0px" });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, [container]);

  const target = active === "new" ? ({ id: "used", Arrow: ChevronRight } as const) : ({ id: "new", Arrow: ChevronLeft } as const);
  const isRight = target.id === "used";

  return (
    <AnimatePresence mode="wait">
      {isBrowsing && (
        <motion.button
          key={target.id}
          type="button"
          onClick={() => onSwitch(target.id)}
          initial={{ opacity: 0, x: isRight ? 60 : -60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: isRight ? 60 : -60 }}
          transition={{ duration: 0.25 }}
          data-cursor="link"
          // Wide screens: a tab on the screen edge, beside the road. Narrower: a pill at the bottom, clear of it.
          className={cn(
            "fixed bottom-[22px] z-[390] flex items-center gap-1.5 rounded-full border-2 border-white bg-accent py-2.5 pl-4 pr-4 font-display text-[17px] font-bold uppercase tracking-wide text-white shadow-[0_10px_30px_rgb(0_0_0/0.35)] hover:bg-accent-hover",
            "min-[1328px]:bottom-auto min-[1328px]:top-[38%] min-[1328px]:w-[38px] min-[1328px]:flex-col min-[1328px]:gap-2.5 min-[1328px]:px-0 min-[1328px]:py-4",
            isRight ? "right-[86px] min-[1328px]:right-0 min-[1328px]:rounded-l-xl min-[1328px]:rounded-r-none min-[1328px]:border-r-0" : "left-9 flex-row-reverse min-[1328px]:left-0 min-[1328px]:rounded-l-none min-[1328px]:rounded-r-xl min-[1328px]:border-l-0"
          )}
        >
          <span className="min-[1328px]:rotate-180 min-[1328px]:[writing-mode:vertical-rl]">{t(...LABELS[target.id])}</span>
          <target.Arrow size={20} aria-hidden />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
