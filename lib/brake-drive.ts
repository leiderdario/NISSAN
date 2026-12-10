/**
 * The intro drive as a TV ad shoots it: full speed down the road, then hard, even braking to a stop.
 * `share` is the part of the distance covered (0 to 1), `speed` a share of full speed.
 */
export function brakeDrive(time: number, total: number, brakeShare: number) {
  const t = Math.min(Math.max(time / total, 0), 1);
  const cruise = 1 - brakeShare;
  const top = 1 / (1 - brakeShare / 2); // full speed that covers the whole distance in `total`
  if (t <= cruise) return { share: top * t, speed: 1, isBraking: false };
  const into = t - cruise;
  return {
    share: Math.min(1, top * (cruise + into - (into * into) / (2 * brakeShare))),
    speed: 1 - into / brakeShare,
    isBraking: t < 1,
  };
}
