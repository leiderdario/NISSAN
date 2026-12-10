export interface FeaturedCar {
  /** Año, marca, modelo y versión: "2023 Nissan Rogue SV" */
  title: string;
  /** VIN completo de 17 caracteres */
  vin: string;
  stock: string;
  miles: number | null;
  /** Foto tuya en public/ */
  photo: string;
  /** Página de ESE auto en downeynissan.com */
  url: string;
}

// VINs never use I, O or Q.
const VIN = /^[A-HJ-NPR-Z0-9]{17}$/;

/** A car is advertised only with every required detail in place. */
export function isComplete(car: FeaturedCar): boolean {
  return (
    Boolean(car.title && car.stock && car.photo) &&
    VIN.test(car.vin) &&
    car.miles !== null &&
    car.url.startsWith("https://www.downeynissan.com/")
  );
}
