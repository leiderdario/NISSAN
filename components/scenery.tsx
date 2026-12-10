"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { CanvasTexture, Object3D, RepeatWrapping, SRGBColorSpace, type InstancedMesh, type Texture } from "three";
import { useTexture } from "@react-three/drei";
import { seeded } from "@/lib/seeded";

// The high desert around the road (the photo is the Owens Valley: sandy soil, sagebrush, rocks, no lawn
// and no trees on the valley floor), at real-world scale.
// Ground: Poly Haven "gravelly_sand", CC0, desaturated to the photo's soil: https://polyhaven.com/a/gravelly_sand
// Plants and rocks: Poly Haven photoscans, CC0, rendered once to cut-outs with this scene's sun:
// searsia_lucida, searsia_burchellii, boulder_01, namaqualand_boulder_02 (polyhaven.com/models)
const UNIT = 5 / 4.65; // scene units per metre: the car is 5 long, a Rogue is 4.65 m
const GROUND_WIDTH = 600;
const GROUND_NEAR = 30;
const GROUND_FAR = -230;
const GROUND_TILE = 6;
const PATCHES = 3; // repeats of the large light/dark soil patches across the ground

interface Kind {
  src: string;
  /** height of the cut-out, in metres */
  height: number;
  aspect: number;
  count: number;
  /** random size range, as shares of `height` */
  scale: [min: number, max: number];
  /** distance from the road's center line */
  from: number;
  to: number;
  /** depth range, toward the horizon */
  near: number;
  far: number;
}

const SAGE: Omit<Kind, "src" | "height" | "aspect"> = { count: 85, scale: [0.35, 0.7], from: 6.2, to: 70, near: 8, far: -150 };
const KINDS: Kind[] = [
  { src: "/scene/plants/sage-0.webp", height: 2.34, aspect: 0.771, ...SAGE },
  { src: "/scene/plants/sage-1.webp", height: 1.99, aspect: 0.734, ...SAGE },
  { src: "/scene/plants/sage-2.webp", height: 1.68, aspect: 0.896, ...SAGE },
  { src: "/scene/plants/sage-3.webp", height: 1.42, aspect: 0.771, ...SAGE },
  { src: "/scene/plants/shrub-0.webp", height: 3.24, aspect: 1.279, count: 18, scale: [0.45, 0.7], from: 8, to: 55, near: 0, far: -150 },
  { src: "/scene/plants/shrub-1.webp", height: 2.59, aspect: 1.383, count: 18, scale: [0.5, 0.8], from: 8, to: 55, near: 0, far: -150 },
  { src: "/scene/plants/rock-0.webp", height: 1.0, aspect: 1.267, count: 26, scale: [0.4, 1.1], from: 6, to: 45, near: -4, far: -110 },
  { src: "/scene/plants/rock-1.webp", height: 0.88, aspect: 2.86, count: 16, scale: [0.5, 1], from: 6.6, to: 50, near: -8, far: -110 },
];

function tiled(source: Texture, isColor: boolean) {
  const t = source.clone();
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(GROUND_WIDTH / GROUND_TILE, (GROUND_NEAR - GROUND_FAR) / GROUND_TILE);
  t.anisotropy = 8;
  if (isColor) t.colorSpace = SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/** Soft round shadow for the foot of each plant. */
function shadowBlob() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(0,0,0,0.55)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

/** Large soft blotches of darker soil, so the tiled ground never shows a repeating pattern. */
function soilPatches() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const random = seeded(29);
  for (let i = 0; i < 90; i++) {
    const x = random() * 512;
    const y = random() * 512;
    const r = 20 + random() * 90;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, `rgba(255,255,255,${0.15 + random() * 0.35})`);
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const t = new CanvasTexture(canvas);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(PATCHES, PATCHES / 2);
  return t;
}

/** Where every copy of one kind stands: [x, z, height in scene units]. */
function place(kind: Kind, seed: number) {
  const random = seeded(seed); // so every visit grows the same landscape
  return Array.from({ length: kind.count }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    // Squared, so more of them crowd toward the road.
    const x = side * (kind.from + random() ** 2 * (kind.to - kind.from));
    const z = kind.near - random() * (kind.near - kind.far);
    const size = kind.height * UNIT * (kind.scale[0] + random() * (kind.scale[1] - kind.scale[0]));
    return [x, z, size] as const;
  });
}

/** One kind of plant: flat photo cut-outs facing the camera plus their shadows, in two draw calls. */
function Plants({ kind, map, shadow, seed }: { kind: Kind; map: Texture; shadow: Texture; seed: number }) {
  const plants = useRef<InstancedMesh>(null);
  const shadows = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!plants.current || !shadows.current) return;
    const item = new Object3D();
    place(kind, seed).forEach(([x, z, size], i) => {
      const width = size * kind.aspect;
      item.position.set(x, size * 0.48, z); // sunk a little so the base meets the ground
      item.rotation.set(0, 0, 0);
      item.scale.set(width, size, 1);
      item.updateMatrix();
      plants.current!.setMatrixAt(i, item.matrix);
      // The sun is high, front right: shadows fall short, behind and to the left.
      item.position.set(x - width * 0.12, 0.02, z - width * 0.1);
      item.rotation.set(-Math.PI / 2, 0, 0);
      item.scale.set(width * 1.15, width * 0.7, 1);
      item.updateMatrix();
      shadows.current!.setMatrixAt(i, item.matrix);
    });
    plants.current.instanceMatrix.needsUpdate = true;
    shadows.current.instanceMatrix.needsUpdate = true;
    plants.current.computeBoundingSphere();
    shadows.current.computeBoundingSphere();
  }, [kind, seed]);

  return (
    <>
      <instancedMesh ref={shadows} args={[undefined, undefined, kind.count]}>
        <planeGeometry />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </instancedMesh>
      <instancedMesh ref={plants} args={[undefined, undefined, kind.count]}>
        <planeGeometry />
        {/* Light and tone are baked into the render, so the scene must not shade them again. */}
        <meshBasicMaterial map={map} alphaTest={0.45} toneMapped={false} fog={false} />
      </instancedMesh>
    </>
  );
}

const TEXTURES = ["/textures/desert-color.jpg", "/textures/desert-normal.jpg", ...KINDS.map((k) => k.src)];

export function Scenery() {
  // These textures are used only here, so their color space is set once, on load.
  const [soilColor, soilNormal, ...photos] = useTexture(TEXTURES, (loaded) =>
    loaded.slice(2).forEach((t) => (t.colorSpace = SRGBColorSpace))
  );
  const ground = useMemo(
    () => ({ map: tiled(soilColor, true), normalMap: tiled(soilNormal, false) }),
    [soilColor, soilNormal]
  );
  const shadow = useMemo(shadowBlob, []);
  const patches = useMemo(soilPatches, []);
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.04, (GROUND_NEAR + GROUND_FAR) / 2]} receiveShadow>
        <planeGeometry args={[GROUND_WIDTH, GROUND_NEAR - GROUND_FAR]} />
        <meshStandardMaterial {...ground} color="#f2ecd8" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.035, (GROUND_NEAR + GROUND_FAR) / 2]}>
        <planeGeometry args={[GROUND_WIDTH, GROUND_NEAR - GROUND_FAR]} />
        <meshBasicMaterial color="#3d3526" alphaMap={patches} transparent opacity={0.45} depthWrite={false} />
      </mesh>
      {KINDS.map((kind, i) => (
        <Plants key={kind.src} kind={kind} map={photos[i]} shadow={shadow} seed={i * 97 + 13} />
      ))}
    </>
  );
}
