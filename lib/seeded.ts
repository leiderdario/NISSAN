/** Repeatable random numbers in [0, 1): the same seed always gives the same sequence. */
export function seeded(seed: number): () => number {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}
