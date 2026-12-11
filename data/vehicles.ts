import type { Text } from "@/lib/lang";
import { SITE } from "@/lib/site";

// No prices on purpose (California advertising rules).
export interface NewModel {
  name: string;
  type: Text;
  /** Tu foto: ponla en public/ y escribe la ruta, ej. "/rogue.jpg". Vacío = espacio en blanco. */
  photo: string;
  /** Inventario nuevo de ese modelo en downeynissan.com. */
  url: string;
  /** 2-3 datos clave que se muestran en la tarjeta. */
  specs: Text[];
}

const dealer = (model: string) => `${SITE.newInventoryUrl}${model}/`;
const mpg = (n: number): Text => [`Up to ${n} MPG`, `Hasta ${n} MPG`];
const seats = (n: number): Text => [`${n} seats`, `${n} asientos`];
const AWD: Text = ["Available AWD", "AWD disponible"];

// Los 3 Nissan más vendidos en EE. UU., primer semestre de 2026.
// VERIFICAR specs antes de publicar: vienen de sitios de concesionarios, no de Nissan.
export const NEW_MODELS: NewModel[] = [
  { name: "Rogue", type: ["Compact SUV", "SUV compacta"], photo: "", url: dealer("rogue"), specs: [mpg(30), seats(5), AWD] },
  { name: "Sentra", type: ["Compact sedan", "Sedán compacto"], photo: "", url: dealer("sentra"), specs: [mpg(33), seats(5)] },
  { name: "Kicks", type: ["Subcompact crossover", "Crossover subcompacto"], photo: "", url: dealer("kicks"), specs: [mpg(31), seats(5), AWD] },
];
