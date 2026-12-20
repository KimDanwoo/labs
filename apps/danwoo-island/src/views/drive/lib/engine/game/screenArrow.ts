import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { chipBeside } from '@views/drive/lib/engine/game/labelSpacing';
import { createElement } from '@views/drive/lib/engine/game/utilities/createElement';
import { arrowAngle, ndcToScreen } from '@views/drive/lib/engine/game/world/areas/circuitArrow';

const ACTIVE = 'is-active';
const ARROW = { margin: 24, orbitRatio: 0.2, minOrbit: 96, radius: 22 } as const;

export class ScreenArrow {
  readonly #element: HTMLElement;
  readonly #shape = createElement('span', 'way-arrow-shape');
  readonly #point = new THREE.Vector3();
  readonly #origin = { x: 0, y: 0 };
  readonly #goal = { x: 0, y: 0 };

  constructor(element: HTMLElement) {
    this.#element = element;
    element.replaceChildren(this.#shape);
  }

  #aim(target: THREE.Vector3 | null): number | null {
    if (!target) return null;
    const { viewport, view, world } = getGame();
    const car = world.visualVehicle?.screenPosition;
    this.#origin.x = (car?.x ?? 0.5) * viewport.width;
    this.#origin.y = (car?.y ?? 0.5) * viewport.height;
    const point = this.#point.copy(target).applyMatrix4(view.camera.matrixWorldInverse);
    const isBehind = point.z > 0;
    ndcToScreen(point.applyMatrix4(view.camera.projectionMatrix), isBehind, viewport, this.#goal);
    return arrowAngle(this.#origin, this.#goal, viewport, ARROW.margin);
  }

  pointTo(target: THREE.Vector3 | null): void {
    const angle = this.#aim(target);
    this.#element.classList.toggle(ACTIVE, angle !== null);
    if (angle === null) return;
    const { viewport, interactivePoints } = getGame();
    const orbit = Math.max(ARROW.minOrbit, Math.min(viewport.width, viewport.height) * ARROW.orbitRatio);
    const y = this.#origin.y + Math.sin(angle) * orbit;
    const orbitX = this.#origin.x + Math.cos(angle) * orbit;
    const x = chipBeside({ x: orbitX, y, radius: ARROW.radius }, interactivePoints.labelRects, viewport.width);
    this.#element.style.transform = `translate(${x}px, ${y}px)`;
    this.#shape.style.transform = `rotate(${angle}rad)`;
  }

  hide(): void {
    this.#element.classList.remove(ACTIVE);
  }
}
