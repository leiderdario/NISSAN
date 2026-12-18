"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { MessageCircle } from "lucide-react";
import { useT } from "@/lib/lang";
import { CTA, HELLO, whatsappUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

// These already show their own WhatsApp button; on small screens the floating one would only cover them.
const HAS_OWN_BUTTON = "#top, #contact, footer";

export function WhatsappButton() {
  const t = useT();
  const [isRedundant, setRedundant] = useState(true);

  useEffect(() => {
    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target)));
      setRedundant(onScreen.size > 0);
    }, { rootMargin: "-30% 0px" });
    document.querySelectorAll(HAS_OWN_BUTTON).forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <motion.a
      href={whatsappUrl(t(...HELLO))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t(...CTA)}
      className={cn(
        "fixed bottom-[18px] right-[18px] z-[400] flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-text shadow-lg transition-[opacity,visibility] duration-200",
        isRedundant && "max-lg:invisible max-lg:opacity-0"
      )}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.96 }}
    >
      <MessageCircle size={26} />
    </motion.a>
  );
}
