import type * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { keepInOverview, OVERVIEW_WIDE } from '@views/drive/lib/engine/game/view/overviewLod';
import { ISLAND_WIDE_CELL } from '@views/drive/lib/engine/game/world/shadowMerge';

export function swapIslandWide(cells: readonly THREE.Object3D[], island: readonly THREE.Object3D[]): void {
  const { objects, ticker, view } = getGame();
  objects.freezeStatic([...cells, ...island]);
  let isIslandWide = false;
  for (const mesh of cells) mesh.userData[ISLAND_WIDE_CELL] = true;
  for (const mesh of island) {
    mesh.visible = false;
    keepInOverview(mesh);
  }
  const swap = (): void => {
    const isWide = view.overview.amount > OVERVIEW_WIDE;
    if (isWide === isIslandWide) return;
    isIslandWide = isWide;
    for (const mesh of cells) mesh.visible = !isWide;
    for (const mesh of island) mesh.visible = isWide;
  };
  ticker.events.on('tick', swap, TICK_ORDER.flora);
}
