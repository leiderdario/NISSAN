import type { Text } from "@/lib/lang";

export type NewCategory = "suv" | "car" | "electric" | "truck";

// No prices on purpose (California advertising rules).
export interface NewModel {
  name: string;
  type: Text;
  categories: NewCategory[];
  image: string;
  /** 2-3 datos clave que se muestran en la tarjeta. */
  specs: Text[];
}

const modelImage = (file: string) =>
  `https://di-enrollment-api.s3.amazonaws.com/nissan/model-row/${file}.png`;

const mpg = (n: number): Text => [`Up to ${n} MPG`, `Hasta ${n} MPG`];
const seats = (n: number): Text => [`${n} seats`, `${n} asientos`];
const AWD: Text = ["Available AWD", "AWD disponible"];
const FOUR_WD: Text = ["Available 4WD", "4WD disponible"];
const STD_AWD: Text = ["Standard AWD", "AWD de serie"];

// VERIFICAR specs antes de publicar: vienen de sitios de concesionarios, no de Nissan.
export const NEW_MODELS: NewModel[] = [
  { name: "Rogue", type: ["Compact SUV", "SUV compacta"], categories: ["suv"], image: modelImage("rogue"), specs: [mpg(30), seats(5), AWD] },
  { name: "Pathfinder", type: ["3-row SUV", "SUV de 3 filas"], categories: ["suv"], image: modelImage("pathfinder"), specs: [mpg(23), seats(8), FOUR_WD] },
  { name: "Kicks", type: ["Subcompact crossover", "Crossover subcompacto"], categories: ["suv"], image: modelImage("kicks"), specs: [mpg(31), seats(5), AWD] },
  { name: "Murano", type: ["Midsize SUV", "SUV mediana"], categories: ["suv"], image: modelImage("murano"), specs: [mpg(23), seats(5), STD_AWD] },
  { name: "Armada", type: ["Full-size SUV", "SUV grande"], categories: ["suv"], image: modelImage("armada"), specs: [seats(8), FOUR_WD] },
  { name: "Rogue Plug-In Hybrid", type: ["Plug-in hybrid SUV", "SUV híbrida enchufable"], categories: ["suv", "electric"], image: modelImage("rogue-phev"), specs: [["38 mi electric range", "38 millas en eléctrico"], seats(7), STD_AWD] },
  { name: "Altima", type: ["Midsize sedan", "Sedán mediano"], categories: ["car"], image: modelImage("altima"), specs: [mpg(30), seats(5), AWD] },
  { name: "Sentra", type: ["Compact sedan", "Sedán compacto"], categories: ["car"], image: modelImage("sentra"), specs: [mpg(33), seats(5)] },
  { name: "Versa", type: ["Subcompact sedan", "Sedán subcompacto"], categories: ["car"], image: modelImage("versa"), specs: [seats(5)] },
  { name: "Z", type: ["Sports car", "Deportivo"], categories: ["car"], image: modelImage("z"), specs: [seats(2), ["Rear-wheel drive", "Tracción trasera"]] },
  { name: "LEAF", type: ["Electric", "Eléctrico"], categories: ["electric"], image: modelImage("nissan_leaf"), specs: [["Up to 303 mi range", "Hasta 303 millas de autonomía"], seats(5)] },
  { name: "Frontier", type: ["Midsize pickup", "Pickup mediana"], categories: ["truck"], image: modelImage("frontier"), specs: [mpg(21), seats(5), FOUR_WD] },
];
