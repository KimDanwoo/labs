import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { Track } from '@views/drive/lib/engine/game/tracks';
import { TAU } from '@views/drive/lib/engine/game/utilities/maths';
import { createParts } from '@views/drive/lib/engine/game/world/islandGeometry';
import {
  type Antenna,
  MIRRORED_WHEELS,
  PINWHEEL,
  type VisualWheel,
  WHEEL_COUNT,
  WHEEL_EASING,
  WHEEL_MAX_Y,
  WHEEL_ROTATION_SCALE,
} from '@views/drive/lib/engine/game/world/visualVehicleParts';

export function createWheels(template: THREE.Object3D, chassis: THREE.Object3D): VisualWheel[] {
  const game = getGame();
  return Array.from({ length: WHEEL_COUNT }, (_, index) => {
    const container = template.clone(true);
    chassis.add(container);
    let suspension: THREE.Object3D | null = null;
    let cylinder: THREE.Object3D | null = null;
    let painted: THREE.Mesh | null = null;
    container.traverse((child) => {
      if (child.name.startsWith('wheelSuspension')) suspension = child;
      if (child.name.startsWith('wheelCylinder')) cylinder = child;
      const isPaintedWheel = child.name.startsWith('wheelPainted') && child instanceof THREE.Mesh;
      if (isPaintedWheel) painted = child;
    });
    if (!cylinder) throw new Error('Wheel cylinder is missing');
    const wheelCylinder: THREE.Object3D = cylinder;
    wheelCylinder.position.set(0, 0, 0);
    if (MIRRORED_WHEELS.has(index)) container.rotation.y = Math.PI;
    return {
      container,
      cylinder: wheelCylinder,
      suspension,
      painted,
      groundTrack: game.tracks.add(new Track(0.5, 'r')),
    };
  });
}

export function updateWheels(wheels: readonly VisualWheel[], steering: number): void {
  const { physicalVehicle: vehicle, inputs, ticker } = getGame();
  const wheelsRotation = (vehicle.forwardSpeed / vehicle.wheels.settings.radius) * WHEEL_ROTATION_SCALE;
  const isActive = (name: string): boolean => inputs.actions.get(name)?.active ?? false;
  const isRolling = !isActive('brake') || isActive('forward') || isActive('backward');

  for (const [index, wheel] of wheels.entries()) {
    const physicalWheel = vehicle.wheels.items[index];
    if (!physicalWheel) continue;
    if (isRolling) wheel.cylinder.rotation.z += MIRRORED_WHEELS.has(index) ? wheelsRotation : -wheelsRotation;
    if (index === 0) wheel.container.rotation.y = Math.PI + steering;
    if (index === 1) wheel.container.rotation.y = steering;
    placeWheel(wheel, physicalWheel, ticker.deltaScaled);
  }
}

const SUSPENSION = { rest: 0.5, shortest: 0.001 } as const;

const suspensionStretch = (wheelY: number): number => Math.max(Math.abs(wheelY) - SUSPENSION.rest, SUSPENSION.shortest);

type PhysicalWheel = ReturnType<typeof getGame>['physicalVehicle']['wheels']['items'][number];

function placeWheel(wheel: VisualWheel, physicalWheel: PhysicalWheel, deltaScaled: number): void {
  const wheelY = Math.min(physicalWheel.basePosition.y - (physicalWheel.suspensionLength ?? 0), WHEEL_MAX_Y);
  wheel.container.position.x = physicalWheel.basePosition.x;
  wheel.container.position.y += (wheelY - wheel.container.position.y) * WHEEL_EASING * deltaScaled;
  wheel.container.position.z = physicalWheel.basePosition.z;
  if (wheel.suspension) wheel.suspension.scale.y = suspensionStretch(wheel.container.position.y);
  if (physicalWheel.contactPoint) {
    wheel.groundTrack.update(new THREE.Vector3().copy(physicalWheel.contactPoint), physicalWheel.inContact);
  }
}

export function createAntenna(chassis: THREE.Object3D): Antenna {
  const mast = createParts();
  mast.rod('iron', PINWHEEL.mastRadius, PINWHEEL.base, PINWHEEL.top);
  const blades = createParts();
  PINWHEEL.blades.forEach((shade, index) => {
    blades.prism(
      shade,
      0,
      PINWHEEL.bladeWidth,
      PINWHEEL.radius,
      {
        scale: [PINWHEEL.thickness, 1, 1],
        position: [0, PINWHEEL.radius / 2, PINWHEEL.bladeWidth / 2],
        matrix: new THREE.Matrix4().makeRotationX((index / PINWHEEL.blades.length) * TAU),
      },
      PINWHEEL.bladeSides,
    );
  });
  blades.prism('iron', PINWHEEL.hub, PINWHEEL.hub, PINWHEEL.hubDepth, { rotation: [0, 0, TAU / 4] });
  const spinner = blades.build();
  spinner.position.set(...PINWHEEL.top);
  chassis.add(mast.build(), spinner);
  return { spinner };
}

export function updateAntenna({ spinner }: Antenna): void {
  const { physicalVehicle: vehicle, ticker } = getGame();
  spinner.rotation.x += ticker.deltaScaled * (PINWHEEL.idleSpin + vehicle.forwardSpeed * PINWHEEL.speedSpin);
}
