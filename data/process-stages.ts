import { NEW_MODELS } from "@/data/vehicles";
import type { Text } from "@/lib/lang";

export interface ProcessStage {
  key: string;
  index: string;
  title: Text;
  description: Text;
  tag: Text;
  image: string;
}

const image = (name: string) => NEW_MODELS.find((m) => m.name === name)!.image;

export const PROCESS_STAGES: ProcessStage[] = [
  {
    key: "message",
    index: "01",
    title: ["Message me directly", "Escríbeme directamente"],
    description: ["Tell me which model, budget or features you're looking for, on WhatsApp or by text.", "Dime qué modelo, presupuesto o características buscas por WhatsApp o mensaje de texto."],
    tag: ["START HERE", "EMPIEZA AQUÍ"],
    image: image("Sentra"),
  },
  {
    key: "choose",
    index: "02",
    title: ["Get videos & options", "Recibe videos y opciones"],
    description: ["I send you real videos from the lot, the Carfax history and the dealership's official numbers before you come in.", "Te envío videos reales desde el lote, historial Carfax y los números oficiales del concesionario antes de que vengas."],
    tag: ["YOUR OPTIONS", "TUS OPCIONES"],
    image: image("Kicks"),
  },
  {
    key: "drive",
    index: "03",
    title: ["VIP test drive", "Prueba de manejo VIP"],
    description: ["We set a time that suits you. I'll have the keys ready and the car parked out front when you arrive.", "Agendamos una hora cómoda para ti; tendré las llaves listas y el auto estacionado al frente cuando llegues."],
    tag: ["BEHIND THE WHEEL", "AL VOLANTE"],
    image: image("Rogue"),
  },
  {
    key: "numbers",
    index: "04",
    title: ["Clear numbers", "Números claros"],
    description: ["We go over the total price, your trade-in value and financing options together, fully transparent.", "Revisamos juntos el precio total, el valor de tu auto a cambio (trade-in) y las opciones de financiamiento con total transparencia."],
    tag: ["NO SURPRISES", "SIN SORPRESAS"],
    image: image("Altima"),
  },
  {
    key: "home",
    index: "05",
    title: ["Drive it home", "Llévate tu auto"],
    description: ["Sign your paperwork stress-free at Downey Nissan and drive away.", "Firma tus documentos sin estrés en Downey Nissan y sal manejando."],
    tag: ["KEYS IN HAND", "LLAVES EN MANO"],
    image: image("Pathfinder"),
  },
];
