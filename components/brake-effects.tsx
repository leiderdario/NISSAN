"use client";

import { useMemo, useRef, type RefObject } from "react";
import { CanvasTexture, MathUtils, Sprite, SpriteMaterial, Vector3, type Mesh } from "three";
import { useFrame } from "@react-three/fiber";

/** Written by the car every frame of its intro; read here. */
export interface BrakeState {
  /** where the car stands on the road */
  z: number;
  /** road units per second */
  velocity: number;
  isBraking: boolean;
  /** set for one frame when the car comes to rest */
  hasStopped: boolean;
}

// Where the tires touch the road, in the car's units (it is 5 long).
const AXLES = [1.45, -1.45];
const TRACK = 0.86; // half the distance between left and right wheels
const POOL = 90; // smoke puffs alive at once
const PUFFS_PER_SECOND = 38;
const STOP_BURST = 12;
const SMOKE = "#e6e0d4";
const SMOKE_OPACITY = 0.38;
const MARK_WIDTH = 0.26;

function drawTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  return new CanvasTexture(canvas);
}

/** A soft round puff. */
function puffTexture() {
  return drawTexture(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgb(255 255 255 / 1)");
    g.addColorStop(0.45, "rgb(255 255 255 / 0.55)");
    g.addColorStop(1, "rgb(255 255 255 / 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });
}

/** Rubber streaks, faint where the tires started to lock (the top of the texture) and solid after. */
function markTexture() {
  return drawTexture(32, 256, (ctx) => {
    for (let x = 0; x < 32; x += 2) {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      const strength = 0.55 + 0.45 * Math.abs(Math.sin(x * 1.7));
      g.addColorStop(0, "rgb(0 0 0 / 0)");
      g.addColorStop(0.35, `rgb(0 0 0 / ${strength})`);
      g.addColorStop(1, `rgb(0 0 0 / ${strength})`);
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 2, 256);
    }
  });
}

interface Puff {
  sprite: Sprite;
  age: number;
  life: number;
  velocity: Vector3;
  from: number;
  to: number;
}

/** Tire smoke and skid marks for the intro's hard stop. */
export function BrakeEffects({ brake }: { brake: RefObject<BrakeState> }) {
  const puffs = useMemo<Puff[]>(() => {
    const map = puffTexture();
    return Array.from({ length: POOL }, () => {
      const sprite = new Sprite(new SpriteMaterial({ map, color: SMOKE, transparent: true, depthWrite: false, opacity: 0 }));
      sprite.visible = false;
      return { sprite, age: Infinity, life: 1, velocity: new Vector3(), from: 1, to: 1 };
    });
  }, []);
  const markMap = useMemo(markTexture, []);
  const marks = useRef<(Mesh | null)[]>([]);
  const next = useRef(0);
  const owed = useRef(0); // fraction of a puff carried to the next frame
  const markStart = useRef<number | null>(null);

  const emit = (x: number, z: number, velocity: number) => {
    const puff = puffs[next.current];
    next.current = (next.current + 1) % POOL;
    const side = Math.sign(x);
    puff.sprite.position.set(x + MathUtils.randFloatSpread(0.25), 0.18, z + MathUtils.randFloatSpread(0.4));
    puff.sprite.material.rotation = Math.random() * Math.PI * 2;
    puff.velocity.set(side * MathUtils.randFloat(0.4, 1.1), MathUtils.randFloat(0.3, 0.65), velocity * 0.25 + MathUtils.randFloatSpread(0.6));
    puff.age = 0;
    puff.life = MathUtils.randFloat(1.8, 3);
    puff.from = MathUtils.randFloat(0.5, 0.9);
    puff.to = MathUtils.randFloat(2.8, 4.4);
    puff.sprite.visible = true;
  };
  const emitAtWheel = (state: BrakeState) => {
    const axle = AXLES[Math.floor(Math.random() * AXLES.length)];
    emit(Math.random() < 0.5 ? -TRACK : TRACK, state.z + axle, state.velocity);
  };

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 30);
    const state = brake.current;

    if (state.isBraking) {
      owed.current += PUFFS_PER_SECOND * delta;
      for (; owed.current >= 1; owed.current--) emitAtWheel(state);
      markStart.current ??= state.z + AXLES[0];
    }
    if (state.hasStopped) for (let i = 0; i < STOP_BURST; i++) emitAtWheel(state);

    for (const puff of puffs) {
      if (!puff.sprite.visible) continue;
      puff.age += delta;
      if (puff.age >= puff.life) {
        puff.sprite.visible = false;
        continue;
      }
      const k = puff.age / puff.life;
      puff.sprite.position.addScaledVector(puff.velocity, delta);
      puff.velocity.x *= 1 - 1.4 * delta; // the air slows it down
      puff.velocity.z *= 1 - 1.4 * delta;
      puff.sprite.scale.setScalar(MathUtils.lerp(puff.from, puff.to, 1 - (1 - k) ** 2));
      puff.sprite.material.opacity = SMOKE_OPACITY * Math.min(1, puff.age / 0.12) * (1 - k) ** 1.5;
    }

    // The front tires draw the marks; the rear ones run over the same lines.
    if (markStart.current === null) return;
    const front = state.z + AXLES[0];
    const length = front - markStart.current;
    marks.current.forEach((mark) => {
      if (!mark) return;
      mark.visible = length > 0.05;
      mark.scale.y = Math.max(length, 0.001);
      mark.position.z = (markStart.current! + front) / 2;
    });
  });

  return (
    <>
      {puffs.map((puff, i) => (
        <primitive key={i} object={puff.sprite} />
      ))}
      {[-TRACK, TRACK].map((x, i) => (
        <mesh key={x} ref={(node) => void (marks.current[i] = node)} visible={false} position={[x, 0.008, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[MARK_WIDTH, 1]} />
          <meshBasicMaterial map={markMap} transparent opacity={0.6} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      ))}
    </>
  );
}
