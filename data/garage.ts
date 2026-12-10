// The cars and colors the visitor can flip through in the hero. Illustrative paint, not a factory chart.
import { NEW_MODELS } from "./vehicles";

export const GARAGE_COLORS = [
  { name: "Scarlet Red", paint: "#9e0b18" },
  { name: "Pearl White", paint: "#e6e8ea" },
  { name: "Gun Metallic", paint: "#4a5059" },
  { name: "Ocean Blue", paint: "#12386f" },
  { name: "Super Black", paint: "#0b0c0e" },
];

export interface GarageCar {
  name: string;
  /** the year of the car the 3D model shows */
  year: number;
  url: string;
  /** radians that turn the model's nose toward the viewer */
  yaw: number;
  /** the material that is the body paint */
  body: RegExp;
  /** the file ships without colors, so every part is painted by its material name */
  isUnpainted: boolean;
  /** only for models whose shape matches the car sold new today */
  msrpFrom?: number;
  credit: { author: string; url: string };
}

const msrp = (name: string) => NEW_MODELS.find((m) => m.name === name)?.msrpFrom;
const sketchfab = (slug: string) => `https://sketchfab.com/3d-models/${slug}`;

export const GARAGE_CARS: GarageCar[] = [
  {
    name: "Rogue", year: 2022, url: "/models/rogue.glb", yaw: 0, body: /Tricoat/, isUnpainted: true, msrpFrom: msrp("Rogue"),
    credit: { author: "tonielpro520", url: sketchfab("2022-nissan-rogue-48fa53c7743745949b9cb518b7b67579") },
  },
  {
    name: "Frontier", year: 2022, url: "/models/frontier.glb", yaw: 0, body: /Gun_Metallic/, isUnpainted: true, msrpFrom: msrp("Frontier"),
    credit: { author: "David_Holiday", url: sketchfab("2022-nissan-frontier-feb34e903db74fc684705ed6fefcd231") },
  },
  {
    name: "Sentra", year: 2013, url: "/models/sentra.glb", yaw: Math.PI / 2, body: /wire_008008136_3/, isUnpainted: false,
    credit: { author: "Davidson", url: sketchfab("nissan-sentra-b17-4e261bd2d93a438ebdabf8cc6b41cf58") },
  },
];
