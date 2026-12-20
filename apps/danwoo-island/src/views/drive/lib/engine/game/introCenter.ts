import type * as THREE from 'three/webgpu';

import type { Respawns } from '@views/drive/lib/engine/game/respawns';

export function introCenter(respawns: Respawns): THREE.Vector3 {
  return respawns.getDefault().position.clone().setY(0);
}
