import type { Text } from "@/lib/lang";
import type { FeaturedCar } from "@/lib/featured-car";

// Edita aquí tus datos. Todo el sitio los toma de este archivo.
export const CONSULTANT = {
  name: "Angel Chacón",
  // Foto en public/. Vacío = se muestran tus iniciales.
  photo: "/angel.jpg",
  // PENDIENTE. Solo dígitos, con código de país. Ejemplo EE. UU.: 15625551234
  whatsapp: "10000000000",
  // PENDIENTE. Número para llamar o mandar SMS, como se muestra en pantalla.
  phone: "(000) 000-0000",
};

// Horario de ventas publicado en downeynissan.com/contact-us (10 dic 2026).
export const HOURS: { days: Text; time: string }[] = [
  { days: ["Monday – Sunday", "Lunes a domingo"], time: "9:00 AM – 9:00 PM" },
];

// Tus 3 usados destacados, con FOTOS TUYAS (ponlas en public/ y escribe la ruta, ej. "/rogue.jpg").
// Una tarjeta solo se publica cuando TODOS sus datos están completos; si no, dice "coming soon".
// California exige VIN completo y número de Stock. Quita el auto en cuanto se venda.
const PENDING: FeaturedCar = { title: "", vin: "", stock: "", miles: null, photo: "", url: "" };
export const FEATURED_CARS: FeaturedCar[] = [PENDING, PENDING, PENDING];

export interface Testimonial {
  name: string;
  car: string;
  stars: 1 | 2 | 3 | 4 | 5;
  text: string;
}

// Solo reseñas REALES (publicar inventadas es ilegal, FTC). Con la lista vacía la sección no aparece.
export const TESTIMONIALS: Testimonial[] = [];
