"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CTA, SITE, whatsappUrl } from "@/lib/site";

const LINKS = [
  { href: "/", label: "Home", tab: null },
  { href: "/#new", label: "New Cars", tab: "new" },
  { href: "/#used", label: "Used Cars", tab: "used" },
  { href: "/#contact", label: "Contact", tab: null },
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

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // On the home page the header floats in the hero's sky until the visitor scrolls.
  const isOverSky = pathname === "/" && atTop && !open;

  return (
    <>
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
              <span className="block font-serif text-[19px] leading-tight">{SITE.brand}</span>
              <span className="block text-[11px] text-white/75">
                at {SITE.dealer}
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
                {link.label}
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
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
                {CTA}
              </a>
            </Button>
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
                {link.label}
              </Link>
            ))}

            <Button asChild variant="whatsapp" className="mt-4">
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
                {CTA}
              </a>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
