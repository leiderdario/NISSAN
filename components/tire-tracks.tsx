"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, type Group, type Mesh } from "three";
import { MARK_WIDTH, markTexture } from "@/components/brake-effects";
import { MARK_LIFE, markStrength, posesBetween, wheelsAt, type Pose } from "@/lib/tire-tracks";

const POOL = 1600; // pieces of mark alive at once, about three full turns; the oldest are reused
const OPACITY = 0.5; // a little under the braking marks: every tire passes over the same circle
const HEIGHT = 0.009; // just above the braking marks
const ASPHALT = 4.4; // half the road's width; rubber leaves no marks on the gravel

type Edge = [leftX: number, leftZ: number, rightX: number, rightZ: number];

/** One mesh for every mark: a pool of four-cornered pieces whose corners carry their own opacity. */
function trackGeometry() {
  const geometry = new BufferGeometry();
  const corners = POOL * 4;
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(corners * 3), 3).setUsage(DynamicDrawUsage));
  geometry.setAttribute("color", new BufferAttribute(new Uint8Array(corners * 4), 4, true).setUsage(DynamicDrawUsage));
  // Across the streaks of the rubber texture, at its solid end.
  geometry.setAttribute("uv", new BufferAttribute(Float32Array.from({ length: corners * 2 }, (_, i) => (i % 2 ? 0.1 : (i / 2) % 2)), 2));
  geometry.setIndex(Array.from({ length: POOL }, (_, i) => [0, 2, 1, 1, 2, 3].map((corner) => i * 4 + corner)).flat());
  return geometry;
}

interface TireTracksProps {
  /** moves the car across the road when the model changes */
  drive: RefObject<Group | null>;
  /** turns it in place */
  turntable: RefObject<Group | null>;
  isParked: RefObject<boolean>;
}

/** Rubber left on the road as the parked car is turned or swapped. It fades, so the road never ends up black. */
export function TireTracks({ drive, turntable, isParked }: TireTracksProps) {
  const geometry = useMemo(trackGeometry, []);
  const map = useMemo(markTexture, []);
  const born = useMemo(() => new Float64Array(POOL).fill(-Infinity), []);
  const mesh = useRef<Mesh>(null);
  const last = useRef<Pose | null>(null);
  const edges = useRef<(Edge | null)[]>([]);
  const next = useRef(0);
  const clearAt = useRef(0);

  useEffect(
    () => () => {
      geometry.dispose();
      map.dispose();
    },
    [geometry, map]
  );

  const addPiece = (from: Edge, to: Edge, now: number) => {
    const piece = next.current;
    next.current = (piece + 1) % POOL;
    born[piece] = now;
    const position = geometry.attributes.position as BufferAttribute;
    [from, to].forEach(([leftX, leftZ, rightX, rightZ], end) => {
      position.setXYZ(piece * 4 + end * 2, leftX, HEIGHT, leftZ);
      position.setXYZ(piece * 4 + end * 2 + 1, rightX, HEIGHT, rightZ);
    });
    position.needsUpdate = true;
  };

  useFrame(({ clock }) => {
    if (!isParked.current || !drive.current || !turntable.current || !mesh.current) return;
    const now = clock.elapsedTime;
    const pose = { x: drive.current.position.x, angle: drive.current.rotation.y + turntable.current.rotation.y };
    const from = last.current ?? pose;
    const poses = posesBetween(from, pose);

    let wheels = wheelsAt(from);
    for (const step of poses) {
      const reached = wheelsAt(step);
      reached.forEach((to, i) => {
        const dx = to.x - wheels[i].x;
        const dz = to.z - wheels[i].z;
        const length = Math.hypot(dx, dz);
        if (length < 1e-4) return;
        const acrossX = (dz / length) * (MARK_WIDTH / 2);
        const acrossZ = (-dx / length) * (MARK_WIDTH / 2);
        const edgeAt = (p: { x: number; z: number }): Edge => [p.x - acrossX, p.z - acrossZ, p.x + acrossX, p.z + acrossZ];
        const end = edgeAt(to);
        const previous = edges.current[i];
        // Starts on the last piece's end so curves have no gaps, unless the tire has turned back.
        const isSameWay = previous && (previous[2] - previous[0]) * acrossX + (previous[3] - previous[1]) * acrossZ > 0;
        if (Math.abs(to.x) < ASPHALT) addPiece(isSameWay ? previous : edgeAt(wheels[i]), end, now);
        edges.current[i] = end;
      });
      wheels = reached;
    }
    // Kept until the car has moved a whole step, so slow turns leave marks too.
    const hasJumped = Math.abs(pose.x - from.x) > 1 && poses.length === 0;
    if (hasJumped) edges.current = [];
    if (!last.current || poses.length > 0 || hasJumped) last.current = pose;
    if (poses.length > 0) clearAt.current = now + MARK_LIFE;

    mesh.current.visible = now < clearAt.current;
    if (!mesh.current.visible) return;
    const color = geometry.attributes.color as BufferAttribute;
    for (let piece = 0; piece < POOL; piece++) {
      const alpha = markStrength(now - born[piece]);
      for (let corner = 0; corner < 4; corner++) color.setW(piece * 4 + corner, alpha);
    }
    color.needsUpdate = true;
  });

  return (
    <mesh ref={mesh} geometry={geometry} visible={false} frustumCulled={false}>
      <meshBasicMaterial map={map} color="#000000" vertexColors transparent opacity={OPACITY} depthWrite={false} side={DoubleSide} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
}
