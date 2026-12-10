"use client";

import { motion } from "motion/react";
import { MessageCircle } from "lucide-react";
import { useT } from "@/lib/lang";
import { CTA, HELLO, whatsappUrl } from "@/lib/site";

export function WhatsappButton() {
  const t = useT();

  return (
    <motion.a
      href={whatsappUrl(t(...HELLO))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t(...CTA)}
      className="fixed bottom-[18px] right-[18px] z-[400] flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-text shadow-lg"
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.96 }}
    >
      <MessageCircle size={26} />
    </motion.a>
  );
}
