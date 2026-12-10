// Pressing the car too many times in a row sets its security alarm off.

export const ALARM_PRESSES = 6;
export const ALARM_WINDOW = 4000; // ms the presses must fall within

/**
 * Adds a press at `now` (ms) to the recent ones and says whether that sets the alarm off.
 * When it does, the count starts over.
 */
export function registerPress(times: readonly number[], now: number): { times: number[]; isAlarm: boolean } {
  const recent = [...times.filter((time) => now - time < ALARM_WINDOW), now];
  return recent.length >= ALARM_PRESSES ? { times: [], isAlarm: true } : { times: recent, isAlarm: false };
}
