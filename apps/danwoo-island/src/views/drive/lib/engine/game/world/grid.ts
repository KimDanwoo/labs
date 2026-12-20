import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { TIDE_LAYER, TIDE_RENDER_ORDER, tideSeaMaterial } from '@views/drive/lib/engine/game/world/tideLoading';

const PLANE_SIZE = 6000;

export class Grid {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.Material>;

  constructor() {
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(PLANE_SIZE, PLANE_SIZE), tideSeaMaterial());
    this.mesh.rotation.x = -Math.PI * 0.5;
    this.mesh.renderOrder = TIDE_RENDER_ORDER.sea;
    this.mesh.layers.enable(TIDE_LAYER);
    const { position } = getGame().reveal;
    this.mesh.position.set(position.x, 0, position.z);
    this.show();
  }

  show(): void {
    getGame().scene.add(this.mesh);
  }

  destroy(): void {
    this.mesh.material.dispose();
    this.mesh.geometry.dispose();
    this.mesh.removeFromParent();
  }
}
