"use client";

import { useEffect, useLayoutEffect, useMemo, type RefObject } from "react";
import { Box3, Group, Mesh, MeshPhysicalMaterial, Object3D, Vector3, type Material, type MeshPhysicalMaterialParameters } from "three";
import { useGLTF } from "@react-three/drei";
import { useAlarmLights } from "@/components/car-reactions";
import { GARAGE_COLORS, type GarageCar } from "@/data/garage";

// Every car is rescaled to this length, so every camera distance is predictable.
export const CAR_LENGTH = 5;
export const DRL_INTENSITY = 1.2;

const BODY: MeshPhysicalMaterialParameters = { color: GARAGE_COLORS[0].paint, metalness: 0.55, roughness: 0.32, clearcoat: 1 };

// For files that ship without colors; their materials are named by part. First match wins.
const PARTS: [RegExp, MeshPhysicalMaterialParameters][] = [
  [/HeadLightsGlass/, { color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.25 }],
  [/BrakeLightsGlass/, { color: "#a00812", roughness: 0.08, transparent: true, opacity: 0.8 }],
  [/Windows$/, { color: "#0b1218", metalness: 0.4, roughness: 0.05, transparent: true, opacity: 0.9 }],
  [/DRLs/, { color: "#ffffff", emissive: "#dfefff", emissiveIntensity: DRL_INTENSITY }],
  [/Badges|ChromeTrims|Mirrors|_Chrome$/, { color: "#e8eaed", metalness: 1, roughness: 0.15 }],
  [/BlackChrome/, { color: "#3a3d42", metalness: 1, roughness: 0.25 }],
  [/HeadLightsBase|Rims1|SilverSkid|Exhausts|BrakeRotors/, { color: "#b9bec4", metalness: 0.9, roughness: 0.35 }],
  [/BrakeLights|DarkRed|Red1|RedLogos/, { color: "#8f0710", roughness: 0.25 }],
  [/Orange|SignalLights/, { color: "#e8780c", roughness: 0.25, emissive: "#ff8a1c", emissiveIntensity: 0 }], // flash with the alarm
  [/Tires/, { color: "#111213", roughness: 0.9 }],
  [/Grille/, { color: "#0c0d0e", metalness: 0.6, roughness: 0.3 }],
  [/./, { color: "#141517", roughness: 0.55 }], // trims, underside, plate, calipers
];

function prepare(source: Object3D, car: GarageCar) {
  const copy = source.clone(true);
  const paint: MeshPhysicalMaterial[] = [];
  const lights: MeshPhysicalMaterial[] = [];
  const signals: MeshPhysicalMaterial[] = [];

  copy.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.castShadow = true;
    const { name, side } = node.material as Material;

    const isBody = car.body.test(name);
    if (!isBody && !car.isUnpainted) return; // keeps the colors the file came with
    const params = isBody ? BODY : PARTS.find(([pattern]) => pattern.test(name))![1];
    const material = new MeshPhysicalMaterial({ ...params, name, side });
    node.material = material;
    if (isBody) paint.push(material);
    if (name.includes("DRLs")) lights.push(material);
    if (/Orange|SignalLights/.test(name)) signals.push(material);
  });

  const object = new Group().add(copy);
  copy.rotation.y = car.yaw;
  object.updateMatrixWorld(true);
  const box = new Box3().setFromObject(object);
  const size = box.getSize(new Vector3());
  const center = box.getCenter(new Vector3());

  return { object, paint, lights, signals, scale: CAR_LENGTH / size.z, offset: new Vector3(-center.x, -box.min.y, -center.z) };
}

// Going back to a car reuses it instead of building its materials again.
const prepared = new WeakMap<Object3D, ReturnType<typeof prepare>>();

interface GarageModelProps {
  car: GarageCar;
  color: number;
  isAlarmOn: boolean;
  /** receives this car's daytime lights, so the intro can switch them on */
  lightsRef: RefObject<MeshPhysicalMaterial[]>;
  /** the car is loaded and in the scene */
  onDrawn: () => void;
}

/** One car standing on the road, in the chosen color. */
export function GarageModel({ car, color, isAlarmOn, lightsRef, onDrawn }: GarageModelProps) {
  const { scene } = useGLTF(car.url);
  const model = useMemo(() => {
    const ready = prepared.get(scene) ?? prepare(scene, car);
    prepared.set(scene, ready);
    return ready;
  }, [scene, car]);
  useAlarmLights(isAlarmOn, model.lights, model.signals, DRL_INTENSITY);

  // A color change only repaints: the car doesn't move.
  useLayoutEffect(() => {
    model.paint.forEach((m) => m.color.set(GARAGE_COLORS[color].paint));
  }, [model, color]);

  useEffect(() => {
    lightsRef.current = model.lights;
    onDrawn();
  }, [model, lightsRef, onDrawn]);

  return (
    <group scale={model.scale}>
      <group position={model.offset}>
        <primitive object={model.object} />
      </group>
    </group>
  );
}
