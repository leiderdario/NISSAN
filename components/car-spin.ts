"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils, type Group } from "three";

const RADIANS_PER_PX = 0.01; // a full turn is about 630px of dragging
const FOLLOW = 9; // how tightly the car follows the finger; lower glides longer
const FULL_TURN = Math.PI * 2;

/**
 * Turns the car in place, all the way round, as the visitor drags sideways. The car turns and not the
 * camera, because the landscape behind is a flat photo that only matches the road from the front.
 * `target` is the angle the car is heading to; anyone may change it.
 */
export function useCarSpin(car: RefObject<Group | null>, target: RefObject<number>, isParked: RefObject<boolean>, model: number) {
  const canvas = useThree((s) => s.gl.domElement);
  const isCalm = useRef(false);

  useEffect(() => {
    isCalm.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dragged: { id: number; x: number } | null = null;
    const handleDown = (e: PointerEvent) => {
      if (isParked.current && e.isPrimary && e.button === 0) dragged = { id: e.pointerId, x: e.clientX };
    };
    const handleMove = (e: PointerEvent) => {
      if (dragged?.id !== e.pointerId) return;
      target.current += (e.clientX - dragged.x) * RADIANS_PER_PX;
      dragged = { id: e.pointerId, x: e.clientX };
    };
    const handleEnd = () => (dragged = null);

    canvas.addEventListener("pointerdown", handleDown);
    // On window: the orbit controls capture the pointer, and a drag may leave the canvas.
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleEnd);
    window.addEventListener("pointercancel", handleEnd);
    return () => {
      canvas.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleEnd);
      window.removeEventListener("pointercancel", handleEnd);
    };
  }, [canvas, target, isParked]);

  // Cars drive in and out nose first, so a new model brings the front back.
  useEffect(() => {
    target.current = Math.round(target.current / FULL_TURN) * FULL_TURN;
  }, [model, target]);

  useFrame((_, delta) => {
    if (!car.current) return;
    const { rotation } = car.current;
    rotation.y = isCalm.current ? target.current : MathUtils.damp(rotation.y, target.current, FOLLOW, delta);
  });
}
