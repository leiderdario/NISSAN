"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";

const SWAP_TIME = 1.1; // seconds
const OFF_STAGE = 15; // far enough to the side to be out of the picture
const TURN = 0.55; // radians the car steers as it leaves and arrives

/**
 * Changing model plays like a game garage: the car pulls out to one side and the next one pulls in
 * from the other. The models are exchanged off screen, and the stage waits there if the next one is
 * still downloading. Returns which model to draw, and the callback it calls once drawn.
 */
export function useGarageSwap(
  model: number,
  direction: 1 | -1,
  car: RefObject<Group | null>,
  shadow: RefObject<Group | null>
) {
  const [shown, setShown] = useState(model);
  const drawn = useRef(model);
  const progress = useRef(1);
  const markDrawn = useCallback(() => {
    drawn.current = shown;
  }, [shown]);

  useEffect(() => {
    if (model === drawn.current && progress.current >= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(model);
      return;
    }
    // Pressed again mid-swap: an arriving car turns back from where it is.
    progress.current = progress.current >= 1 ? 0 : Math.min(progress.current, 1 - progress.current);
  }, [model]);

  useFrame((_, delta) => {
    if (progress.current >= 1 || !car.current || !shadow.current) return;
    let p = Math.min(1, progress.current + Math.min(delta, 1 / 30) / SWAP_TIME);
    if (p >= 0.5 && drawn.current !== model) {
      setShown(model);
      p = 0.5;
    }
    progress.current = p;
    const isArriving = p >= 0.5;
    // Leaving accelerates, arriving brakes.
    const away = isArriving ? (1 - (p - 0.5) * 2) ** 3 : (p * 2) ** 3;
    car.current.position.x = shadow.current.position.x = (isArriving ? direction : -direction) * away * OFF_STAGE;
    car.current.rotation.y = -direction * away * TURN;
  });

  return [shown, markDrawn] as const;
}
