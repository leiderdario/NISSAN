// Run: node lib/alarm-trigger.test.ts
import assert from "node:assert/strict";
import { ALARM_PRESSES, ALARM_WINDOW, registerPress } from "./alarm-trigger.ts";

/** Presses at the given times, starting from no history. */
function pressAll(times: number[]) {
  let history: number[] = [];
  let isAlarm = false;
  for (const now of times) ({ times: history, isAlarm } = registerPress(history, now));
  return { history, isAlarm };
}

// Six quick presses set the alarm off; five do not.
assert.equal(pressAll([0, 300, 600, 900, 1200, 1500]).isAlarm, true);
assert.equal(pressAll([0, 300, 600, 900, 1200]).isAlarm, false);
assert.equal(ALARM_PRESSES, 6);

// Presses spread wider than the window never add up.
const slow = Array.from({ length: 12 }, (_, i) => i * (ALARM_WINDOW / 4));
assert.equal(pressAll(slow).isAlarm, false);

// The alarm starts a fresh count, so it doesn't fire again on the very next press.
assert.deepEqual(pressAll([0, 100, 200, 300, 400, 500]).history, []);
assert.equal(pressAll([0, 100, 200, 300, 400, 500, 600]).isAlarm, false);

// The history it returns is new: the caller's array is left untouched.
const before = [0, 100];
registerPress(before, 200);
assert.deepEqual(before, [0, 100]);

console.log("alarm-trigger: ok");
