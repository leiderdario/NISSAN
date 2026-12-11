import type { Metadata } from "next";
import { Barlow_Condensed, Fraunces, Manrope } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WhatsappButton } from "@/components/whatsapp-button";
import { SmoothScrollProvider } from "@/components/smooth-scroll-provider";
import { CustomCursor } from "@/components/custom-cursor";
import { ROLE, SITE } from "@/lib/site";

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
  title: `${SITE.name} — ${ROLE[0]} at ${SITE.dealer}`,
  description: `New Nissans and pre-owned cars with ${SITE.name}, ${ROLE[0]} at ${SITE.dealer} in Downey, California. English and Spanish.`,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      // lib/lang.ts changes it to "es" in the browser.
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${manrope.variable} ${barlow.variable}`}
    >
      <body>
        <SmoothScrollProvider>
          <SiteHeader />
          {/* Explicit color: browser extensions that recolor <body> made the car cards unreadable. */}
          <main id="main" className="text-text">{children}</main>
          <SiteFooter />
          <WhatsappButton />
          <CustomCursor />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
