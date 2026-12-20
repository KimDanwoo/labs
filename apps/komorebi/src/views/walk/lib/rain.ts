import { sceneX, sceneY } from '@views/walk/lib/perspective';
import { REGION, type Region } from '@views/walk/model/world/world';
import * as THREE from 'three';

const DROPS = 320;
const FALL_SPEED = 70;
const DRIFT = 0.18;

const BUS_SHELTER = {
  left: sceneX(12),
  right: sceneX(36),
  top: sceneY(24),
  bottom: sceneY(67),
};

interface RainFrame {
  dt: number;
  level: number;
  camera: THREE.Vector3;
  isStill: boolean;
  darkness: number;
  region: Region;
}

function underBusShelter(x: number, y: number): boolean {
  return x > BUS_SHELTER.left && x < BUS_SHELTER.right && y > BUS_SHELTER.bottom && y < BUS_SHELTER.top;
}

export function createRain(scene: THREE.Scene) {
  let seed = 31;
  const random = () => {
    seed = (seed * 1_664_525 + 1_013_904_223) >>> 0;
    return seed / 4_294_967_296;
  };
  const drops = Array.from({ length: DROPS }, () => ({
    x: random() * 120 - 60,
    y: random() * 80 - 40,
    speed: 0.8 + random() * 0.4,
    depth: random(),
  }));
  const positions = new Float32Array(DROPS * 6);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const colors = new Float32Array(DROPS * 6);
  drops.forEach((drop, i) => {
    const light = 0.32 + drop.depth * 0.45;
    colors.set([light * 0.85, light * 0.93, light, light * 0.85, light * 0.93, light], i * 6);
  });
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const material = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthTest: false });
  const lines = new THREE.LineSegments(geometry, material);
  lines.renderOrder = 5.5;
  lines.frustumCulled = false;
  lines.visible = false;
  scene.add(lines);

  return {
    update({ dt, level, camera, isStill, darkness, region }: RainFrame) {
      lines.visible = level > 0.01 && !isStill;
      if (!lines.visible) return;
      material.opacity = level * (0.52 - darkness * 0.2);
      const hasShelter = region === REGION.busStop;
      drops.forEach((drop, i) => {
        const speed = FALL_SPEED * drop.speed * (0.45 + drop.depth * 0.55);
        drop.y -= speed * dt;
        drop.x -= speed * DRIFT * dt;
        if (drop.y < -40) drop.y += 80;
        if (drop.x < -60) drop.x += 120;
        const x = camera.x + drop.x;
        const y = camera.y + drop.y;
        const streak = 0.55 + drop.depth * 1.35;
        const isSheltered = hasShelter && underBusShelter(x, y);
        const length = isSheltered ? 0 : streak;
        positions.set([x, y, 4, x + length * DRIFT, y + length, 4], i * 6);
      });
      geometry.attributes.position!.needsUpdate = true;
    },
    dispose() {
      scene.remove(lines);
      geometry.dispose();
      material.dispose();
    },
  };
}
