import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { OVERVIEW_SETTLED_AMOUNT } from '@views/drive/lib/engine/game/view/viewConfig';

const DETAIL_RADIUS = 2;
const KEEP_KEY = 'keepInOverview';

export function keepInOverview(object: THREE.Object3D): void {
  object.traverse((child) => {
    child.userData[KEEP_KEY] = true;
  });
}

function worldRadius(mesh: THREE.Mesh): number {
  const { geometry } = mesh;
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  const radius = geometry.boundingSphere?.radius ?? Infinity;
  return radius * mesh.matrixWorld.getMaxScaleOnAxis();
}

function isOverviewDetail(object: THREE.Object3D): object is THREE.Mesh {
  const isSingleMesh = object instanceof THREE.Mesh && !(object instanceof THREE.InstancedMesh);
  if (!isSingleMesh) return false;
  const isKept = object.userData[KEEP_KEY] === true;
  if (isKept) return false;
  return worldRadius(object) < DETAIL_RADIUS;
}

export class OverviewDetail {
  #hidden: THREE.Mesh[] = [];
  #isHiding = false;

  constructor() {
    getGame().ticker.events.on('tick', () => this.#sync(), TICK_ORDER.overviewDetail);
  }

  #sync(): void {
    const shouldHide = getGame().view.overview.amount > OVERVIEW_SETTLED_AMOUNT;
    if (shouldHide === this.#isHiding) return;
    this.#isHiding = shouldHide;
    if (shouldHide) this.#hide();
    else this.#show();
  }

  #hide(): void {
    const details: THREE.Mesh[] = [];
    getGame().scene.traverse((object) => {
      const isShownDetail = object.visible && isOverviewDetail(object);
      if (isShownDetail) details.push(object);
    });
    for (const mesh of details) mesh.visible = false;
    this.#hidden = details;
  }

  #show(): void {
    for (const mesh of this.#hidden) mesh.visible = true;
    this.#hidden = [];
  }
}
