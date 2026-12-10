"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import type { Group, MeshPhysicalMaterial } from "three";
import { hornTail, startHorn } from "@/lib/car-sounds";

// How the car answers a visitor's press: it honks for as long as it is held and rocks on its springs.
const MAX_CLICK_MOVE = 5; // px a press may move and still count; beyond that it is a drag to rotate
const TAP = 180; // ms; a release sooner than this is a tap, answered with "mec meeec"
const ROLL_PUSH = 0.09; // rad/s given to the body's side-to-side lean per push
const PITCH_PUSH = 0.05; // rad/s given to its nose dip
const STIFFNESS = 120; // about 1.7 rocks a second, like a loaded SUV on its springs
const DAMPING = 5; // a few fading rocks, then still
const BLINK = 3; // alarm flashes per second
const FLASH_DRL = 2.6;
const FLASH_SIGNAL = 3;

/**
 * Honks while the car is held. `onPush` runs the moment it is pressed; `onPress` runs once it is
 * released, for every real press but not for drags.
 */
export function useCarPress(onPress: () => void, onPush: (event: ThreeEvent<PointerEvent>) => void) {
  const isPressed = useRef(false);
  const release = useRef<(() => void) | null>(null);
  // A press still held when the scene goes away must not leave the horn stuck on.
  useEffect(() => () => release.current?.(), []);

  const handlePointerDown = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      if (isPressed.current) return;
      const { clientX, clientY } = event.nativeEvent;
      const pressedAt = performance.now();
      const stopHorn = startHorn();
      isPressed.current = true;
      onPush(event);

      const finish = (isPress: boolean) => {
        isPressed.current = false;
        release.current = null;
        stopHorn();
        window.removeEventListener("pointermove", handleMove);
        window.removeEventListener("pointerup", handleUp);
        window.removeEventListener("pointercancel", handleCancel);
        if (!isPress) return;
        if (performance.now() - pressedAt < TAP) hornTail();
        onPress();
      };
      const handleMove = (e: PointerEvent) => {
        if (Math.hypot(e.clientX - clientX, e.clientY - clientY) > MAX_CLICK_MOVE) finish(false);
      };
      const handleUp = () => finish(true);
      const handleCancel = () => finish(false); // e.g. the finger turned the press into a scroll

      window.addEventListener("pointermove", handleMove);
      window.addEventListener("pointerup", handleUp);
      window.addEventListener("pointercancel", handleCancel);
      release.current = () => finish(false);
    },
    [onPress, onPush]
  );

  return { handlePointerDown };
}

/**
 * A small rock on the springs when the car is pushed: it leans away from the side that was pressed,
 * dips its nose a touch and settles. Returns `push(side)`, side being -1 (left) or 1 (right).
 */
export function useWobble(body: RefObject<Group | null>) {
  const roll = useRef({ angle: 0, speed: 0 });
  const pitch = useRef({ angle: 0, speed: 0 });
  useFrame((_, delta) => {
    if (!body.current) return;
    const step = Math.min(delta, 1 / 30); // a slow frame must not make the springs explode
    for (const spring of [roll.current, pitch.current]) {
      spring.speed += (-STIFFNESS * spring.angle - DAMPING * spring.speed) * step;
      spring.angle += spring.speed * step;
    }
    body.current.rotation.z = roll.current.angle;
    body.current.rotation.x = pitch.current.angle;
  });
  return useCallback((side: number) => {
    roll.current.speed -= side * ROLL_PUSH;
    pitch.current.speed += PITCH_PUSH;
  }, []);
}

/** Flashes the daytime and turn-signal lights while the alarm sounds, and restores them after. */
export function useAlarmLights(isAlarmOn: boolean, drls: MeshPhysicalMaterial[], signals: MeshPhysicalMaterial[], idleDrl: number) {
  const wasOn = useRef(false);
  useFrame(({ clock }) => {
    if (!isAlarmOn) {
      if (!wasOn.current) return;
      wasOn.current = false;
      drls.forEach((m) => (m.emissiveIntensity = idleDrl));
      signals.forEach((m) => (m.emissiveIntensity = 0));
      return;
    }
    wasOn.current = true;
    const isLit = Math.floor(clock.elapsedTime * BLINK * 2) % 2 === 0;
    drls.forEach((m) => (m.emissiveIntensity = isLit ? FLASH_DRL : 0.2));
    signals.forEach((m) => (m.emissiveIntensity = isLit ? FLASH_SIGNAL : 0));
  });
}
