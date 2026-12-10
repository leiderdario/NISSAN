"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { setLang, useLang, useT, type Text } from "@/lib/lang";
import { CTA, HELLO, SITE, whatsappUrl } from "@/lib/site";

const LINKS: { href: string; label: Text; tab: string | null }[] = [
  { href: "/", label: ["Home", "Inicio"], tab: null },
  { href: "/#new", label: ["New Cars", "Autos nuevos"], tab: "new" },
  { href: "/#used", label: ["Used Cars", "Seminuevos"], tab: "used" },
  { href: "/#contact", label: ["Contact", "Contacto"], tab: null },
];

function switchTab(tab: string | null) {
  if (tab) window.dispatchEvent(new CustomEvent("switch-tab", { detail: tab }));
}

function useAtTop() {
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return atTop;
}

export function SiteHeader() {
  const atTop = useAtTop();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const lang = useLang();
  const t = useT();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // On the home page the header floats in the hero's sky until the visitor scrolls.
  const isOverSky = pathname === "/" && atTop && !open;

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-[-60px] z-[999] rounded-sm bg-text px-4.5 py-3 font-semibold text-bg transition-[top] focus:top-4"
      >
        {t("Skip to content", "Saltar al contenido")}
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[500] h-[var(--nav-h)] border-b transition-colors duration-300",
          isOverSky
            ? "border-transparent bg-transparent text-white [text-shadow:0_1px_8px_rgb(6_24_48/0.6)]"
            : "border-b-2 border-accent bg-asphalt/95 text-white shadow-[0_6px_24px_rgb(0_0_0/0.35)] backdrop-blur-md"
        )}
      >
        <div className="wrap flex h-full items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <img src="/icon.svg" alt="" width={40} height={40} className="drop-shadow-[0_2px_6px_rgb(6_24_48/0.35)]" />
            <span>
              <span className="block font-serif text-[19px] leading-tight">{SITE.name}</span>
              <span className="block text-[11px] text-white/75">
                {t("at", "en")} {SITE.dealer}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-9 lg:flex">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => switchTab(link.tab)}
                className={cn(
                  "group relative text-[14px] font-medium tracking-[0.02em] transition-opacity duration-200 hover:opacity-100",
                  pathname === link.href ? "font-semibold opacity-100" : "opacity-75"
                )}
              >
                {t(...link.label)}
                <span
                  className={cn(
                    "absolute -bottom-1 left-0 h-0.5 w-0 transition-all duration-300 group-hover:w-full",
                    isOverSky ? "bg-current" : "bg-accent",
                    pathname === link.href && "w-full"
                  )}
                />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3.5">
            <Button asChild variant="whatsapp" size="sm" className="hidden sm:inline-flex">
              <a href={whatsappUrl(t(...HELLO))} target="_blank" rel="noopener noreferrer">
                {t(...CTA)}
              </a>
            </Button>
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "es" : "en")}
              aria-label={lang === "en" ? "Cambiar a español" : "Switch to English"}
              data-cursor="link"
              className="flex h-[34px] cursor-pointer items-center gap-1 rounded-full border border-white/50 px-3 text-[12px] font-bold"
            >
              <span className={cn(lang !== "en" && "opacity-50")}>EN</span>
              <span aria-hidden>/</span>
              <span className={cn(lang !== "es" && "opacity-50")}>ES</span>
            </button>
            <button
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="flex h-[38px] w-[38px] items-center justify-center lg:hidden"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.42, ease: [0.22, 0.61, 0.36, 1] }}
            className="fixed inset-0 z-[499] flex flex-col items-center justify-center gap-8 bg-asphalt pt-[var(--nav-h)] text-white lg:hidden"
          >
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-display text-[28px] font-bold uppercase tracking-wide"
                onClick={() => {
                  setOpen(false);
                  switchTab(link.tab);
                }}
              >
                {t(...link.label)}
              </Link>
            ))}

            <Button asChild variant="whatsapp" className="mt-4">
              <a href={whatsappUrl(t(...HELLO))} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
                {t(...CTA)}
              </a>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
