import gsap from 'gsap';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import {
  COMPACT_SCREEN,
  FLIGHT,
  FRAME_INSETS,
  HIDDEN_CLASS,
  PAN_REACH,
  WIDE_HUD,
} from '@views/drive/lib/engine/game/mapConfig';
import { motionSeconds } from '@views/drive/lib/engine/game/utilities/reducedMotion';
import type { OverviewFrame, ScreenInsets } from '@views/drive/lib/engine/game/view/overviewFrame';

export function mapInsets(width: number, height: number): ScreenInsets {
  const isNarrow = width <= COMPACT_SCREEN.width;
  const isShort = height <= COMPACT_SCREEN.height;
  const isShortAndWide = isShort && !isNarrow;
  if (isShortAndWide) return FRAME_INSETS.short;
  if (isNarrow) return FRAME_INSETS.compact;
  const extra = width >= WIDE_HUD.width ? Math.max(0, width * WIDE_HUD.insetRatio - WIDE_HUD.baseInset) : 0;
  return { ...FRAME_INSETS.wide, right: FRAME_INSETS.wide.right + extra };
}

export function flyFocus(target: THREE.Vector3, duration: number): void {
  gsap.to(getGame().view.focusPoint.position, {
    x: target.x,
    z: target.z,
    duration: motionSeconds(duration),
    ease: FLIGHT.ease,
    overwrite: true,
  });
}

export function panWithin(bounds: OverviewFrame, focus: THREE.Vector3): void {
  const offset = new THREE.Vector2(focus.x - bounds.center.x, focus.z - bounds.center.z);
  offset.clampLength(0, bounds.radius * PAN_REACH);
  const { position } = getGame().view.focusPoint;
  position.x = bounds.center.x + offset.x;
  position.z = bounds.center.z + offset.y;
}

export interface ScreenSpot {
  x: number;
  y: number;
  readonly isVisible: boolean;
}

export function screenSpot(world: THREE.Vector3, projected: THREE.Vector3): ScreenSpot {
  const { camera } = getGame().view;
  const { width, height } = getGame().viewport;
  projected.copy(world).project(camera);
  const isVisible = projected.z < 1 && Math.abs(projected.x) < 1.1 && Math.abs(projected.y) < 1.1;
  return { x: (projected.x * 0.5 + 0.5) * width, y: (-projected.y * 0.5 + 0.5) * height, isVisible };
}

export function placeAtSpot(element: HTMLElement, spot: ScreenSpot, placements: WeakMap<HTMLElement, string>): void {
  const placement = spot.isVisible ? `translate3d(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px, 0)` : HIDDEN_CLASS;
  if (placements.get(element) === placement) return;
  placements.set(element, placement);
  element.classList.toggle(HIDDEN_CLASS, !spot.isVisible);
  if (spot.isVisible) element.style.transform = placement;
}
