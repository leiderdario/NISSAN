import { existsSync } from "node:fs";
import { ConsultantCard } from "@/components/consultant-card";
import { ContactSection } from "@/components/contact-section";
import { HeroSection } from "@/components/hero-section";
import { PrepProcess } from "@/components/prep-process";
import { RoadTrip } from "@/components/road-trip";
import { SplitExperience } from "@/components/split-experience";
import { Testimonials } from "@/components/testimonials";

// Drop the file in public/models/ and the hero turns 3D; without it the photo shows.
const MODEL = "/models/rogue.glb";

export default function HomePage() {
  const model = existsSync(`public${MODEL}`) ? MODEL : undefined;

  return (
    <>
      <HeroSection model={model} />
      <RoadTrip>
        <ConsultantCard />
        <SplitExperience />
        <PrepProcess />
        <Testimonials />
        <ContactSection />
      </RoadTrip>
    </>
  );
}
