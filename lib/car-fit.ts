/**
 * How far the camera must stand from the car's center for the car, turned by `spin` radians, to fill
 * at most `share` of the picture's width. Sideways the car is over twice as wide as from the front.
 */
export function fitDistance(spin: number, car: { width: number; length: number }, halfFov: number, aspect: number, share: number) {
  const sin = Math.abs(Math.sin(spin));
  const cos = Math.abs(Math.cos(spin));
  const width = car.length * sin + car.width * cos;
  const depth = car.length * cos + car.width * sin;
  return width / share / (2 * Math.tan(halfFov) * aspect) + depth / 2;
}
