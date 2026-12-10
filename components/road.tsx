"use client";

import { useMemo } from "react";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from "three";
import { useTexture } from "@react-three/drei";

// Two-way mountain road, in the same units as the car (a car is 5 long, a lane is 3.6 m ≈ 3.9).
// The car drives right down the middle, over the double yellow, so it owns the whole road.
const HALF_WIDTH = 4.4; // asphalt
const SHOULDER = 5.4; // gravel edge
const EDGE = 0.35; // ragged band where the asphalt crumbles into the gravel
const WHEEL_TRACKS = [-2.9, -1.15, 1.15, 2.9]; // where everyday traffic polishes each lane
const ROAD_NEAR = 30; // behind the camera
const ROAD_FAR = -230; // lost in the haze
const TILE = 2.6; // size of one asphalt texture repeat: small, so the aggregate reads up close
const GRIT = 1.8; // normal-map strength: deeper pits and stones in the asphalt
const LINE_WIDTH = 0.11;
const YELLOW = "#e8a911";
const WHITE = "#e9e9e4";
const LINES: [x: number, color: string][] = [
  [-0.12, YELLOW],
  [0.12, YELLOW],
  [-3.95, WHITE],
  [3.95, WHITE],
];

const WIDTH = HALF_WIDTH * 2;
const LENGTH = ROAD_NEAR - ROAD_FAR;
const CENTER_Z = (ROAD_NEAR + ROAD_FAR) / 2;

// Poly Haven, CC0: "asphalt_02" https://polyhaven.com/a/asphalt_02, "rock_ground_02" https://polyhaven.com/a/rock_ground_02
const TEXTURES = [
  "/textures/asphalt-color.jpg",
  "/textures/asphalt-normal.jpg",
  "/textures/asphalt-rough.jpg",
  "/textures/gravel-color.jpg",
  "/textures/gravel-normal.jpg",
];

function tiled(source: Texture, isColor: boolean, width = WIDTH + EDGE * 2) {
  const t = source.clone();
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(width / TILE, LENGTH / TILE);
  t.anisotropy = 8; // keeps the grain sharp at the shallow viewing angle
  if (isColor) t.colorSpace = SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/** A texture drawn in code, repeated `times` along the road. */
function drawn(width: number, height: number, times: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const t = new CanvasTexture(canvas);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(1, times);
  t.anisotropy = 8;
  return t;
}

/** Opaque asphalt with crumbling, uneven edges. */
function raggedEdges() {
  return drawn(256, 1024, LENGTH / 24, (ctx) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 256, 1024);
    ctx.fillStyle = "#000";
    const band = (EDGE / (WIDTH + EDGE * 2)) * 256;
    for (let y = 0; y < 1024; y += 2) {
      // Slow waves plus grit, different on each side.
      const left = band * (0.45 + 0.3 * Math.sin(y / 37) + 0.25 * Math.random());
      const right = band * (0.45 + 0.3 * Math.sin(y / 53 + 2) + 0.25 * Math.random());
      ctx.fillRect(0, y, left, 2);
      ctx.fillRect(256 - right, y, right, 2);
    }
  });
}

/** Darker, smoother streaks where tires run. */
function tireWear() {
  return drawn(32, 1024, LENGTH / 30, (ctx) => {
    for (let x = 0; x < 32; x++) {
      const shade = Math.round(255 * Math.sin((Math.PI * x) / 31) ** 2 * (0.6 + 0.4 * Math.random()));
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x, 0, 1, 1024);
    }
  });
}

/** Wandering lines of crack sealant ("tar snakes"). */
function tarSnakes() {
  return drawn(512, 2048, LENGTH / 60, (ctx) => {
    ctx.strokeStyle = "#fff";
    ctx.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      ctx.lineWidth = 1 + Math.random() * 1.5;
      ctx.beginPath();
      let x = Math.random() * 512;
      let y = Math.random() * 2048;
      ctx.moveTo(x, y);
      for (let step = 0; step < 40; step++) {
        x = Math.min(500, Math.max(12, x + (Math.random() - 0.5) * 40));
        y += 8 + Math.random() * 14;
        ctx.lineTo(x, y % 2048);
        if (y > 2048) {
          y -= 2048;
          ctx.moveTo(x, y);
        }
      }
      ctx.stroke();
    }
  });
}

/** Speckled mask so the paint looks worn instead of drawn on. */
function paintWear() {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < 2600; i++) {
    const shade = Math.floor(90 + Math.random() * 130);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1 + Math.random() * 3, 1 + Math.random() * 3);
  }
  const t = new CanvasTexture(canvas);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(1, LENGTH / 12);
  t.anisotropy = 8;
  return t;
}

export function Road() {
  const [color, normal, rough, gravelColor, gravelNormal] = useTexture(TEXTURES);
  const asphalt = useMemo(
    () => ({ map: tiled(color, true), normalMap: tiled(normal, false), roughnessMap: tiled(rough, false) }),
    [color, normal, rough]
  );
  const gravel = useMemo(
    () => ({ map: tiled(gravelColor, true, SHOULDER * 2), normalMap: tiled(gravelNormal, false, SHOULDER * 2) }),
    [gravelColor, gravelNormal]
  );
  const masks = useMemo(() => ({ paint: paintWear(), edges: raggedEdges(), tires: tireWear(), tar: tarSnakes() }), []);

  return (
    <group rotation-x={-Math.PI / 2}>
      <mesh position={[0, -CENTER_Z, -0.02]} receiveShadow>
        <planeGeometry args={[SHOULDER * 2, LENGTH]} />
        <meshStandardMaterial {...gravel} color="#c9bfae" roughness={1} />
      </mesh>
      <mesh position={[0, -CENTER_Z, 0]} receiveShadow>
        <planeGeometry args={[WIDTH + EDGE * 2, LENGTH]} />
        <meshStandardMaterial {...asphalt} normalScale={[GRIT, GRIT]} color="#6d6f72" alphaMap={masks.edges} alphaTest={0.5} />
      </mesh>
      <mesh position={[0, -CENTER_Z, 0.003]} receiveShadow>
        <planeGeometry args={[WIDTH, LENGTH]} />
        <meshStandardMaterial color="#141414" roughness={0.35} alphaMap={masks.tar} transparent opacity={0.45} depthWrite={false} />
      </mesh>
      {WHEEL_TRACKS.map((x) => (
        <mesh key={x} position={[x, -CENTER_Z, 0.004]} receiveShadow>
          <planeGeometry args={[0.7, LENGTH]} />
          <meshStandardMaterial color="#1b1c1e" roughness={0.45} alphaMap={masks.tires} transparent opacity={0.35} depthWrite={false} />
        </mesh>
      ))}
      {LINES.map(([x, paint]) => (
        <mesh key={x} position={[x, -CENTER_Z, 0.006]} receiveShadow>
          <planeGeometry args={[LINE_WIDTH, LENGTH]} />
          <meshStandardMaterial color={paint} roughness={0.65} alphaMap={masks.paint} transparent />
        </mesh>
      ))}
    </group>
  );
}
