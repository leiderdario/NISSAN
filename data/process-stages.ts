import { NEW_MODELS } from "@/data/vehicles";

export interface ProcessStage {
  key: string;
  index: string;
  title: string;
  description: string;
  tag: string;
  image: string;
}

const image = (name: string) => NEW_MODELS.find((m) => m.name === name)!.image;

export const PROCESS_STAGES: ProcessStage[] = [
  {
    key: "message",
    index: "01",
    title: "Message me",
    description: "Tell me what you need and your budget on WhatsApp.",
    tag: "START HERE",
    image: image("Sentra"),
  },
  {
    key: "choose",
    index: "02",
    title: "Choose",
    description: "I send you the cars that fit, new or pre-owned, with photos and details.",
    tag: "YOUR OPTIONS",
    image: image("Kicks"),
  },
  {
    key: "drive",
    index: "03",
    title: "Test drive",
    description: "We set a time and the car is ready for you when you arrive.",
    tag: "BEHIND THE WHEEL",
    image: image("Rogue"),
  },
  {
    key: "numbers",
    index: "04",
    title: "Review the numbers",
    description: "We go over price, trade-in and payment options with the dealership.",
    tag: "NO SURPRISES",
    image: image("Altima"),
  },
  {
    key: "home",
    index: "05",
    title: "Drive home",
    description: "Sign the paperwork at the dealership and take your car home.",
    tag: "KEYS IN HAND",
    image: image("Pathfinder"),
  },
];
