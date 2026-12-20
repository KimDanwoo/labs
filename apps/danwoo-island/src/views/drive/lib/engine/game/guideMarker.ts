import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { warmWhileDetached } from '@views/drive/lib/engine/game/preRenderer';
import type { Spot } from '@views/drive/lib/engine/game/respawnAim';
import { prefersReducedMotion } from '@views/drive/lib/engine/game/utilities/reducedMotion';

const MARKER = { radius: 0.45, height: 1.1, segments: 4, lift: 3.1, bob: 0.3, bobSpeed: 4, spinSpeed: 1.5 } as const;
const COLOR = '#d9442e';
const RENDER_ORDER = 8;

type MarkerMesh = THREE.Mesh<THREE.ConeGeometry, THREE.MeshBasicNodeMaterial>;
let markerTemplate: MarkerMesh | null = null;

function template(): MarkerMesh {
  if (markerTemplate) return markerTemplate;
  const material = new THREE.MeshBasicNodeMaterial({ color: COLOR, depthTest: false, transparent: true });
  markerTemplate = new THREE.Mesh(new THREE.ConeGeometry(MARKER.radius, MARKER.height, MARKER.segments), material);
  markerTemplate.rotation.x = Math.PI;
  markerTemplate.renderOrder = RENDER_ORDER;
  return markerTemplate;
}

export function warmGuideMarker(): void {
  warmWhileDetached(template());
}

export class GuideMarker {
  readonly #mesh: MarkerMesh;

  constructor({ x, z }: Spot) {
    this.#mesh = template().clone();
    this.#mesh.position.set(x, MARKER.lift, z);
    getGame().scene.add(this.#mesh);
  }

  update(elapsed: number): void {
    if (prefersReducedMotion()) return;
    this.#mesh.position.y = MARKER.lift + Math.sin(elapsed * MARKER.bobSpeed) * MARKER.bob;
    this.#mesh.rotation.y = elapsed * MARKER.spinSpeed;
  }

  dispose(): void {
    this.#mesh.removeFromParent();
  }
}
