// Edita aquí tus datos. Todo el sitio los toma de este archivo.
export const CONSULTANT = {
  name: "Your Name",
  // Pon tu foto en public/ y escribe la ruta, ej. "/me.jpg". Vacío = se muestran tus iniciales.
  photo: "",
  yearsExperience: 5, // cambia por tu cifra real
  languages: ["English", "Spanish"],
  // Solo dígitos, con código de país. Ejemplo EE. UU.: 15625551234
  whatsapp: "10000000000",
  // Número para el botón de llamar: como se muestra en pantalla.
  phone: "(000) 000-0000",
};

// Horario de ejemplo: cámbialo por el tuyo.
export const HOURS = [
  { days: "Monday – Friday", time: "9:00 AM – 7:00 PM" },
  { days: "Saturday", time: "9:00 AM – 6:00 PM" },
  { days: "Sunday", time: "10:00 AM – 5:00 PM" },
];

// CIFRAS DE EJEMPLO. Pon las reales antes de publicar (publicar cifras inventadas es publicidad engañosa).
export const TRUST = {
  rating: 4.9,
  families: 300,
};

// Cargos que el concesionario incluye en el precio publicado de los usados (vistos en downeynissan.com).
// VERIFICAR con el concesionario antes de publicar.
export const DEALER_FEES = [
  { label: "Doc fee", amount: 85 },
  { label: "Electronic vehicle registration", amount: 37 },
  { label: "Emissions testing", amount: 50 },
];

// Cuota estimada de los carros usados.
export const FINANCING = {
  apr: 7.9, // tasa anual en %
  months: 72, // plazo
  downPaymentPct: 10, // enganche en %
};

export interface Testimonial {
  name: string;
  car: string;
  stars: 1 | 2 | 3 | 4 | 5;
  text: string;
  /** Muestra la etiqueta "Sample review". Quítalo solo cuando la reseña sea real. */
  sample?: boolean;
}

// DATOS DE EJEMPLO. Publicar reseñas inventadas es ilegal en EE. UU. (FTC): reemplázalas por reales.
export const TESTIMONIALS: Testimonial[] = [
  { name: "Maria G.", car: "Nissan Rogue", stars: 5, sample: true, text: "Explained everything in Spanish and had the car ready when I arrived." },
  { name: "James T.", car: "Nissan Frontier", stars: 5, sample: true, text: "Straight answers on price and my trade-in. No pressure at all." },
  { name: "Luis R.", car: "Used Nissan Sentra", stars: 5, sample: true, text: "First car loan for me. I understood every number before signing." },
  { name: "Ashley P.", car: "Nissan Kicks", stars: 4, sample: true, text: "Quick replies on WhatsApp and an easy test drive." },
];
