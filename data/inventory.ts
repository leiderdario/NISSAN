import { USED_CARS, type UsedCar } from "@/data/vehicles";
import VIN_SPECS from "@/data/vin-specs.json";

// Technical data decoded from each VIN with NHTSA's public vPIC service (vpic.nhtsa.dot.gov), once,
// on December 10, 2026. Fields the VIN does not encode are simply absent.
export interface VinSpecs {
  model?: string;
  body?: string;
  drive?: string;
  fuel?: string;
  transmission?: string;
  engine?: string;
  doors?: string;
  builtIn?: string;
}

export type InventoryCar = UsedCar & VinSpecs & { make: string };

const specs: Record<string, VinSpecs> = VIN_SPECS;

export const INVENTORY: InventoryCar[] = USED_CARS.map((car) => ({
  ...car,
  ...specs[car.vin],
  make: car.name.split(" ")[0],
}));
