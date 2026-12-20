import * as THREE from 'three/webgpu';

import { SKIP_PRE_RENDER } from '@views/drive/lib/engine/game/preRenderer';

const FORGE_TOOLS = ['hammer', 'blade', 'grinder', 'blower', 'charcoal'] as const;

export function hideForgeTools(require: (name: string) => THREE.Object3D): void {
  for (const name of FORGE_TOOLS) {
    require(name).traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.geometry = new THREE.BufferGeometry();
      child.visible = false;
      child.userData[SKIP_PRE_RENDER] = true;
    });
  }
}
