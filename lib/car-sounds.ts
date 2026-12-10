// Car sounds, synthesized so no audio file is downloaded.
// Browsers only allow sound after a user gesture, which is always what starts these.

/** Pitches of the two horns sounding together, in Hz (a typical car horn pair). */
const HORN_TONES = [415, 520];
const HORN_VOLUME = 0.18;
const FADE = 0.015; // s; softens the clicks at each edge
/** After a quick tap, the second, longer honk of "mec meeec". */
const TAIL_GAP = 0.07;
const TAIL_LENGTH = 0.5;
/** Disarm chirps: two short blips. */
const CHIRPS = [0, 0.16];
const CHIRP_LENGTH = 0.06;
/** Siren: a tone that sweeps up and drops, over and over. */
const SIREN_CENTER = 1000; // Hz
const SIREN_SPAN = 450; // Hz either side
const SIREN_SWEEPS = 2.6; // per second
const SIREN_VOLUME = 0.1;

let context: AudioContext | null = null;
const audio = () => (context ??= new AudioContext());

/** Starts a horn at `start` (audio time) and returns how to stop it at a given time. */
function horn(start: number) {
  const ctx = audio();
  // Sawtooth waves through a low-pass filter sound like a horn's buzzing diaphragm.
  const filter = new BiquadFilterNode(ctx, { type: "lowpass", frequency: 1900, Q: 0.8 });
  const gain = new GainNode(ctx, { gain: 0 });
  filter.connect(gain).connect(ctx.destination);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(HORN_VOLUME, start + FADE);
  const tones = HORN_TONES.map((frequency) => {
    const tone = new OscillatorNode(ctx, { type: "sawtooth", frequency });
    tone.connect(filter);
    tone.start(start);
    return tone;
  });
  return (end: number) => {
    const at = Math.max(end, start + FADE);
    gain.gain.setTargetAtTime(0, at, FADE / 3);
    tones.forEach((tone) => tone.stop(at + FADE * 4));
  };
}

/** Honks for as long as the press lasts: call the returned function on release. */
export function startHorn(): () => void {
  const stop = horn(audio().currentTime);
  return () => stop(audio().currentTime);
}

/** The long "meeec" that answers a quick tap. */
export function hornTail(): void {
  const start = audio().currentTime + TAIL_GAP;
  horn(start)(start + TAIL_LENGTH);
}

/** The two short chirps a car gives when its alarm is switched off with the key fob. */
export function chirp(): void {
  const now = audio().currentTime;
  CHIRPS.forEach((offset) => horn(now + offset)(now + offset + CHIRP_LENGTH));
}

/** Sounds the security alarm until the returned function is called. */
export function startAlarm(): () => void {
  const ctx = audio();
  const siren = new OscillatorNode(ctx, { type: "square", frequency: SIREN_CENTER });
  // A sawtooth wobble on the pitch gives the rising "whoop" of a car alarm.
  const sweep = new OscillatorNode(ctx, { type: "sawtooth", frequency: SIREN_SWEEPS });
  const depth = new GainNode(ctx, { gain: SIREN_SPAN });
  const filter = new BiquadFilterNode(ctx, { type: "lowpass", frequency: 3200 });
  const gain = new GainNode(ctx, { gain: 0 });
  sweep.connect(depth).connect(siren.frequency);
  siren.connect(filter).connect(gain).connect(ctx.destination);
  const now = ctx.currentTime;
  gain.gain.linearRampToValueAtTime(SIREN_VOLUME, now + FADE);
  siren.start(now);
  sweep.start(now);
  return () => {
    const end = ctx.currentTime;
    gain.gain.setTargetAtTime(0, end, FADE / 3);
    siren.stop(end + FADE * 4);
    sweep.stop(end + FADE * 4);
  };
}
