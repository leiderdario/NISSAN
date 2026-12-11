"use client";

import { Component, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { KeyRound } from "lucide-react";
import { Group, MathUtils, Object3D, Vector3, type DirectionalLight, type MeshPhysicalMaterial, type PerspectiveCamera } from "three";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useT } from "@/lib/lang";
import { ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Road } from "@/components/road";
import { Scenery } from "@/components/scenery";
import { useCarPress, useWobble } from "@/components/car-reactions";
import { useCarSpin } from "@/components/car-spin";
import { BrakeEffects, type BrakeState } from "@/components/brake-effects";
import { TireTracks } from "@/components/tire-tracks";
import { GarageControls } from "@/components/garage-controls";
import { useGarageSwap } from "@/components/garage-swap";
import { CAR_LENGTH, DRL_INTENSITY, GarageModel } from "@/components/garage-car";
import { GARAGE_CARS } from "@/data/garage";
import { registerPress } from "@/lib/alarm-trigger";
import { brakeDrive } from "@/lib/brake-drive";
import { fitDistance } from "@/lib/car-fit";
import { chirp, startAlarm } from "@/lib/car-sounds";

// Intro: the car races straight at the viewer from deep in the scene and stops hard right in front of them.
const INTRO_DELAY = 0.35; // seconds after the loader starts lifting: the car launches mid-fade
const INTRO_DRIVE = 2.6; // seconds
const START_DEPTH = 38; // how far back the car starts
const START_FOV = 40; // a wider lens at the start makes the approach feel faster
const FINAL_FOV = 32;
const BRAKE_SHARE = 0.35; // share of the drive spent braking
const BRAKE_DIP = 0.045; // radians the nose dives under braking
const SETTLE = 0.9; // seconds the body takes to spring back level once stopped
const SPRING = 11; // radians per second of that rebound
const SPRING_DAMPING = 4.5;
const SHAKE = 0.05; // the camera jolts this much when the car stops
const SHAKE_TIME = 0.45; // seconds
const BUMP_HEIGHT = 0.012; // suspension bounce while rolling, in car-length units
const BUMP_ROLL = 0.005; // radians of side-to-side sway while rolling
const MAX_SPEED_BLUR = 2; // px of motion blur at top speed
const LIGHTS_ON = 0.25; // share of the drive the daytime lights take to come on
const SHADOW_FROM = 0.9; // share of the distance after which the floor shadow shows

// Framing, as shares of the screen: the car stands on the road with its base this far down.
// Mirrored in landscape.tsx (--horizon): change both together.
const CAR_SCREEN_HEIGHT = 0.6;
const CAR_SCREEN_WIDTH = 0.94; // limit on narrow phones
const CAR_BOTTOM = 0.76;
const CAMERA_HEIGHT = 0.47; // share of the car's height; a low camera makes it look imposing
const SPIN_STEP = Math.PI / 2; // radians the 360° button turns the car
const TOP_VIEW = 0.25; // radians from straight above: dragging up shows the roof
const TOP_ZOOM = 0.9; // the camera backs off this much more as it rises, so the whole car fits from above
const ALARM_MAX = 30000; // ms; the alarm switches itself off so it never becomes a chore
const SUN: [number, number, number] = [4, 11, 5];
const HAZE = "#8e8665"; // dusty desert air: the road melts into this at the horizon, matching the photo's valley floor
// The Rogue's size once scaled. Every model is framed with it, so the camera never moves between cars.
const CAR_SIZE = { width: 2.26, height: 1.87 };

const FULL_SPEED = START_DEPTH / (INTRO_DRIVE * (1 - BRAKE_SHARE / 2)); // road units per second

/** The car's share of the screen height. */
function carShare(car: { width: number; height: number }, width: number, height: number) {
  return Math.min(CAR_SCREEN_HEIGHT, (CAR_SCREEN_WIDTH * (width / height) * car.height) / car.width);
}

/** Puts the camera at a low height looking level down the lane, with the horizon placed on screen. */
function frameCamera(camera: PerspectiveCamera, width: number, height: number) {
  const share = carShare(CAR_SIZE, width, height);
  const toFront = CAR_SIZE.height / share / (2 * Math.tan(MathUtils.degToRad(FINAL_FOV / 2)));
  const eye = CAMERA_HEIGHT * CAR_SIZE.height;
  const horizon = CAR_BOTTOM - CAMERA_HEIGHT * share;
  camera.position.set(0, eye, CAR_LENGTH / 2 + toFront);
  camera.lookAt(0, eye, 0);
  // Shifts the picture so the horizon lands there without tilting the camera.
  camera.setViewOffset(width, height, 0, (0.5 - horizon) * height, width, height);
  return new Vector3(0, eye, 0);
}

function InitialFrame() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  useLayoutEffect(() => {
    camera.fov = START_FOV;
    frameCamera(camera, size.width, size.height);
  }, [camera, size]);
  return null;
}

/** Fires once everything inside the same Suspense has loaded and been drawn. */
function SceneReady({ onReady }: { onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    // Compiling every shader now keeps the intro's first frames from stuttering.
    gl.compile(scene, camera);
    let frame = requestAnimationFrame(() => (frame = requestAnimationFrame(onReady)));
    return () => cancelAnimationFrame(frame);
  }, [gl, scene, camera, onReady]);
  return null;
}

/** Index into GARAGE_CARS and GARAGE_COLORS, and which way the last model change went. */
interface Garage {
  model: number;
  color: number;
  direction: 1 | -1;
}

interface CarProps {
  controls: React.RefObject<OrbitControlsImpl | null>;
  isStarted: boolean;
  isAlarmOn: boolean;
  onPress: () => void;
  /** the car has stopped in front of the viewer */
  onArrive: () => void;
  garage: Garage;
  /** the angle the car is turned to, in radians; 0 faces the viewer */
  spin: React.RefObject<number>;
  /** a model failed to download: go back to the first one */
  onModelError: () => void;
}

function Car({ controls, isStarted, isAlarmOn, onPress, onArrive, garage, spin, onModelError }: CarProps) {
  useGLTF(GARAGE_CARS[0].url); // holds the loader until the first car is here
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const canvas = useThree((s) => s.gl.domElement);
  const lights = useRef<MeshPhysicalMaterial[]>([]);
  const body = useRef<Group>(null);
  const push = useWobble(body);
  const turntable = useRef<Group>(null);
  // The car leans away from the side the visitor pressed.
  const handlePush = useCallback((event: ThreeEvent<PointerEvent>) => push(event.point.x < 0 ? -1 : 1), [push]);
  const { handlePointerDown } = useCarPress(onPress, handlePush);
  const drive = useRef<Group>(null);
  const shadow = useRef<Group>(null);
  const sun = useRef<DirectionalLight>(null);
  const sunAim = useMemo(() => new Object3D(), []);
  const elapsed = useRef(0);
  const done = useRef(false);
  const baseDistance = useRef(0); // camera to car, level with it
  const brake = useRef<BrakeState>({ z: -START_DEPTH, velocity: 0, isBraking: false, hasStopped: false });
  const hasMoved = useRef(false); // false when reduced motion skips the drive: no smoke then
  const [shown, markDrawn] = useGarageSwap(garage.model, garage.direction, drive, shadow);
  useCarSpin(turntable, spin, done, garage.model);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elapsed.current = INTRO_DELAY + INTRO_DRIVE + SETTLE;
    }
  }, []);

  // After the intro, a resized window only needs the framing redone.
  useEffect(() => {
    if (!done.current || !controls.current) return;
    controls.current.target.copy(frameCamera(camera, size.width, size.height));
    baseDistance.current = camera.position.distanceTo(controls.current.target);
    controls.current.update();
  }, [camera, controls, size]);

  useFrame((_, delta) => {
    if (!controls.current || !drive.current || !shadow.current || !turntable.current) return;
    if (done.current) {
      // 0 when level with the car, 1 when looking straight down on the roof.
      const rise = 1 - (controls.current.getPolarAngle() - TOP_VIEW) / (Math.PI / 2 - TOP_VIEW);
      const fromAbove = baseDistance.current * (1 + TOP_ZOOM * MathUtils.clamp(rise, 0, 1));
      const footprint = { width: CAR_SIZE.width, length: CAR_LENGTH };
      const sideways = fitDistance(turntable.current.rotation.y, footprint, MathUtils.degToRad(FINAL_FOV / 2), size.width / size.height, CAR_SCREEN_WIDTH);
      const distance = Math.max(fromAbove, sideways);
      camera.position.sub(controls.current.target).setLength(distance).add(controls.current.target);
      return;
    }
    controls.current.enabled = false;
    // Waits at the starting line until the loader lifts. Capped so a slow frame doesn't skip the intro.
    if (isStarted) elapsed.current += Math.min(delta, 1 / 30);
    const time = elapsed.current - INTRO_DELAY;
    const t = MathUtils.clamp(time / INTRO_DRIVE, 0, 1);

    const { share, speed, isBraking } = brakeDrive(time, INTRO_DRIVE, BRAKE_SHARE);
    const stopped = time - INTRO_DRIVE; // seconds since it stopped; negative while driving
    drive.current.position.z = -START_DEPTH * (1 - share);
    const hasStopped = stopped >= 0 && hasMoved.current && brake.current.velocity > 0;
    if (stopped < 0 && time > 0) hasMoved.current = true;
    brake.current = { z: drive.current.position.z, velocity: FULL_SPEED * speed, isBraking, hasStopped };
    if (stopped >= 0) onArrive(); // setState with the same value is a no-op
    // The sun's shadow area is small and sharp, so it travels with the car.
    sunAim.position.z = drive.current.position.z;
    if (sun.current) sun.current.position.z = SUN[2] + drive.current.position.z;
    // Road texture: a light bounce and sway that fade with speed.
    drive.current.position.y = BUMP_HEIGHT * speed * (Math.sin(time * 23) + 0.5 * Math.sin(time * 37));
    drive.current.rotation.z = BUMP_ROLL * speed * Math.sin(time * 17);
    canvas.style.filter = speed > 0.02 ? `blur(${(MAX_SPEED_BLUR * speed).toFixed(2)}px)` : "";
    const glow = DRL_INTENSITY * MathUtils.clamp(t / LIGHTS_ON, 0, 1);
    lights.current.forEach((m) => (m.emissiveIntensity = glow));
    // A floor shadow stretches badly in motion, so it appears once the car has all but arrived.
    shadow.current.visible = share > SHADOW_FROM;
    // The nose dives as the brakes bite, then the body rocks back and settles.
    drive.current.rotation.x =
      stopped < 0
        ? BRAKE_DIP * (isBraking ? Math.min(1, (1 - speed) * 4) : 0)
        : BRAKE_DIP * Math.cos(stopped * SPRING) * Math.exp(-stopped * SPRING_DAMPING);
    const s = MathUtils.clamp(stopped / SETTLE, 0, 1);

    camera.fov = MathUtils.lerp(START_FOV, FINAL_FOV, share);
    const target = frameCamera(camera, size.width, size.height);
    // The stop jolts the camera, as if the viewer flinched.
    if (hasMoved.current && stopped >= 0 && stopped < SHAKE_TIME) {
      const fade = (1 - stopped / SHAKE_TIME) ** 2;
      camera.position.x += SHAKE * fade * Math.sin(stopped * 60);
      camera.position.y += SHAKE * 0.6 * fade * Math.sin(stopped * 47);
    }

    if (s === 1) {
      done.current = true;
      controls.current.target.copy(target);
      baseDistance.current = camera.position.distanceTo(target);
      controls.current.enabled = true;
      controls.current.update();
    }
  });

  return (
    <>
      <group ref={drive} onPointerDown={handlePointerDown}>
        {/* Rocks on its springs when pushed; its origin sits on the road. */}
        <group ref={body}>
          {/* Inside the springs, so a push still leans the car away from the visitor however it is turned. */}
          <group ref={turntable}>
            {/* Its own boundaries: a car still downloading must not blank the whole scene. */}
            <Fallback key={shown} fallback={null} onError={onModelError}>
              <Suspense fallback={null}>
                <GarageModel car={GARAGE_CARS[shown]} color={garage.color} isAlarmOn={isAlarmOn} lightsRef={lights} onDrawn={markDrawn} />
              </Suspense>
            </Fallback>
          </group>
        </group>
      </group>
      <BrakeEffects brake={brake} />
      <TireTracks drive={drive} turntable={turntable} isParked={done} />
      {/* Soft darkening right under the car, on top of the sun's hard shadow. */}
      <group ref={shadow} visible={false} position-y={0.012}>
        <ContactShadows opacity={0.55} blur={2} scale={9} far={3} />
      </group>
      <directionalLight
        ref={sun}
        target={sunAim}
        position={SUN}
        intensity={2.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <primitive object={sunAim} />
    </>
  );
}

// A broken file or a browser without WebGL shows the photo instead of crashing the page.
class Fallback extends Component<{ fallback: ReactNode; children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError(); // the loader must not wait for a scene that will never come
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface CarViewerProps {
  fallback: ReactNode;
  /** the intro drive waits for this */
  isStarted: boolean;
  /** called once the road, scenery and car are all drawn (or the 3D failed) */
  onReady: () => void;
}

export function CarViewer({ fallback, isStarted, onReady }: CarViewerProps) {
  const t = useT();
  const controls = useRef<OrbitControlsImpl>(null);
  const presses = useRef<number[]>([]);
  const [isAlarmOn, setAlarmOn] = useState(false);
  const [isArrived, setArrived] = useState(false);
  const arrive = useCallback(() => setArrived(true), []);
  const [garage, setGarage] = useState<Garage>({ model: 0, color: 0, direction: 1 });
  const stepModel = useCallback((direction: 1 | -1) => {
    setGarage((g) => ({ ...g, model: (g.model + direction + GARAGE_CARS.length) % GARAGE_CARS.length, direction }));
  }, []);
  const spin = useRef(0);
  const turnCar = useCallback(() => {
    spin.current += SPIN_STEP;
  }, []);
  const pickColor = useCallback((color: number) => setGarage((g) => ({ ...g, color })), []);
  const showFirstModel = useCallback(() => setGarage((g) => ({ ...g, model: 0 })), []);
  // The other cars download once the first one has arrived, so changing model feels instant.
  useEffect(() => {
    if (isArrived) GARAGE_CARS.slice(1).forEach((car) => useGLTF.preload(car.url));
  }, [isArrived]);
  const handlePress = useCallback(() => {
    const next = registerPress(presses.current, Date.now());
    presses.current = next.times;
    if (next.isAlarm) setAlarmOn(true);
  }, []);
  const turnOffAlarm = useCallback(() => {
    setAlarmOn(false);
    chirp();
  }, []);

  useEffect(() => {
    if (!isAlarmOn) return;
    const stopAlarm = startAlarm();
    const timer = setTimeout(() => setAlarmOn(false), ALARM_MAX);
    const handleKey = (event: KeyboardEvent) => event.key === "Escape" && turnOffAlarm();
    window.addEventListener("keydown", handleKey);
    return () => {
      stopAlarm();
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKey);
    };
  }, [isAlarmOn, turnOffAlarm]);

  return (
    <Fallback fallback={fallback} onError={onReady}>
      <div className="relative h-full w-full">
        {/* pan-y lets a finger still scroll the page on phones; sideways drags rotate the car. */}
        <Canvas
          camera={{ position: [0, 1, 12], fov: 32, near: 0.05 }}
          dpr={[1, 1.75]}
          shadows="soft"
          aria-label={t("3D Nissan, drag to rotate or look from above", "Nissan en 3D, arrastra para girarlo o verlo desde arriba")}
          className="!touch-pan-y [&_canvas]:!touch-pan-y"
        >
          <fog attach="fog" args={[HAZE, 35, 170]} />
          <ambientLight intensity={0.8} />
          <directionalLight position={[-6, 3, -4]} intensity={0.9} />
          {/* Studio reflections built in code, so nothing is downloaded. */}
          <Environment resolution={128}>
            <Lightformer intensity={2.5} position={[0, 5, 2]} scale={[8, 3, 1]} />
            <Lightformer intensity={1.2} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
            <Lightformer intensity={1.2} position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} />
          </Environment>
          <InitialFrame />
          {/* One boundary: the loader lifts only when all of it is on screen. */}
          <Suspense fallback={null}>
            <Scenery />
            <Road />
            <Car controls={controls} isStarted={isStarted} isAlarmOn={isAlarmOn} onPress={handlePress} onArrive={arrive} garage={garage} spin={spin} onModelError={showFirstModel} />
            <SceneReady onReady={onReady} />
          </Suspense>
          {/* Zoom stays off so the mouse wheel keeps scrolling the page. */}
          <OrbitControls
            ref={controls}
            enableZoom={false}
            enablePan={false}
            minPolarAngle={TOP_VIEW}
            maxPolarAngle={Math.PI / 2}
            // Sideways drags turn the car instead (car-spin.ts).
            minAzimuthAngle={0}
            maxAzimuthAngle={0}
          />
        </Canvas>
        {/* The garage opens once the car has arrived. */}
        {isArrived && <GarageControls model={garage.model} color={garage.color} onStep={stepModel} onColor={pickColor} onTurn={turnCar} />}
        {/* Only exists while the alarm sounds. */}
        {isAlarmOn && (
          <button
            type="button"
            onClick={turnOffAlarm}
            className="absolute left-1/2 top-[19%] flex -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full bg-accent px-5 py-3 text-[13px] font-bold uppercase tracking-[0.12em] text-white shadow-[0_8px_28px_rgba(195,0,47,0.5)] ring-4 ring-white/30 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-safe:animate-pulse"
          >
            <KeyRound size={17} aria-hidden />
            Turn off alarm
          </button>
        )}
      </div>
    </Fallback>
  );
}
