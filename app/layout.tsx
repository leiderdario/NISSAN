import type { Metadata } from "next";
import { Barlow_Condensed, Fraunces, Manrope } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WhatsappButton } from "@/components/whatsapp-button";
import { SmoothScrollProvider } from "@/components/smooth-scroll-provider";
import { CustomCursor } from "@/components/custom-cursor";
import { SITE } from "@/lib/site";

// No explicit weights: the variable font avoids Google's "kit" URLs that break Turbopack.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-serif" });

// Section titles: bold condensed capitals, the dealership look (a free font, not Nissan's own).
const barlow = Barlow_Condensed({ subsets: ["latin"], variable: "--font-display", weight: ["600", "700"] });

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: `${SITE.brand} — New & Used Cars at ${SITE.dealer}`,
  description: `Shop new Nissans and pre-owned cars with ${SITE.name}, ${SITE.role} at ${SITE.dealer} in Downey, California. Message me on WhatsApp.`,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${manrope.variable} ${barlow.variable}`}
    >
      <body>
        <SmoothScrollProvider>
          <a
            href="#main"
            className="fixed left-4 top-[-60px] z-[999] rounded-sm bg-text px-4.5 py-3 font-semibold text-bg transition-[top] focus:top-4"
          >
            Skip to content
          </a>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <WhatsappButton />
          <CustomCursor />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
