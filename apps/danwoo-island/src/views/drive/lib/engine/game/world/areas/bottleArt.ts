import gsap from 'gsap';
import * as THREE from 'three/webgpu';

import { motionSeconds } from '@views/drive/lib/engine/game/utilities/reducedMotion';
import { QUARTER_TURN, createParts } from '@views/drive/lib/engine/game/world/islandGeometry';

const SIDES = 10;
const BODY = { radius: 0.22, length: 0.68 } as const;
const SHOULDER = { length: 0.14 } as const;
const NECK = { radius: 0.09, length: 0.2 } as const;
const LIP = { radius: 0.11, length: 0.05 } as const;
const GLINT = { length: 0.42, height: 0.025, width: 0.06, shift: -0.06 } as const;
const BASE = { radius: 0.2, length: 0.03 } as const;
const CORK = { top: 0.08, bottom: 0.095, length: 0.15, bulge: 0.05 } as const;
const SCROLL = { radius: 0.085, length: 0.46, peek: 0.035 } as const;
const RIBBON = { radius: 0.092, width: 0.06 } as const;
const BURY = 0.07;
const REST_TILT = 0.12;
const SCALE = 1.35;
const NECK_START = BODY.length / 2 + SHOULDER.length;
const MOUTH_X = NECK_START + NECK.length + LIP.length;

const SPILLED = {
  cork: { position: [MOUTH_X + 0.45, CORK.bottom - BURY, 0.42], rotation: [QUARTER_TURN, 0, 0.4] },
  scroll: { position: [MOUTH_X + 0.75, -BURY - 0.04, -0.15], scale: [1, 0.22, 4.2] },
} as const;
const TIP = { angle: 0.55, rise: 0.35, settle: 0.6 } as const;
const POP = { at: 0.3, duration: 0.55, arc: 0.9 } as const;
const UNROLL = { at: 0.55, slide: 0.45, flatten: 0.5 } as const;
const ROCK = { speed: 1.1, roll: 0.05 } as const;

export interface BottleSpot {
  readonly position: THREE.Vector3;
  readonly yaw: number;
  readonly phase: number;
}

function glassGroup(): THREE.Group {
  const parts = createParts();
  const along = [0, 0, -QUARTER_TURN] as const;
  parts.prism('palmLeaf', BODY.radius, BODY.radius, BODY.length, { rotation: along }, SIDES);
  parts.prism('signalGlass', BASE.radius, BASE.radius, BASE.length, {
    position: [-BODY.length / 2 - BASE.length / 2, 0, 0],
    rotation: along,
  });
  parts.prism(
    'palmLeaf',
    NECK.radius,
    BODY.radius,
    SHOULDER.length,
    {
      position: [BODY.length / 2 + SHOULDER.length / 2, 0, 0],
      rotation: along,
    },
    SIDES,
  );
  parts.prism(
    'palmLeaf',
    NECK.radius,
    NECK.radius,
    NECK.length,
    {
      position: [NECK_START + NECK.length / 2, 0, 0],
      rotation: along,
    },
    SIDES,
  );
  parts.prism(
    'signalGlass',
    LIP.radius,
    LIP.radius,
    LIP.length,
    {
      position: [MOUTH_X - LIP.length / 2, 0, 0],
      rotation: along,
    },
    SIDES,
  );
  parts.box('bunting4', [GLINT.length, GLINT.height, GLINT.width], {
    position: [0, BODY.radius, GLINT.shift],
  });
  return parts.build();
}

function corkGroup(): THREE.Group {
  const parts = createParts();
  parts.prism('mango', CORK.top, CORK.bottom, CORK.length, { rotation: [0, 0, -QUARTER_TURN] });
  parts.prism('pineapple', CORK.bottom, CORK.bottom, CORK.bulge, {
    position: [CORK.length / 2 - CORK.bulge / 2, 0, 0],
    rotation: [0, 0, -QUARTER_TURN],
  });
  return parts.build();
}

function scrollGroup(): THREE.Group {
  const parts = createParts();
  const along = [0, 0, -QUARTER_TURN] as const;
  parts.prism('paperBoard', SCROLL.radius, SCROLL.radius, SCROLL.length, { rotation: along }, SIDES);
  parts.prism('bunting2', RIBBON.radius, RIBBON.radius, RIBBON.width, { rotation: along }, SIDES);
  return parts.build();
}

const SEALED_SCROLL_Y = BODY.radius - SCROLL.radius + SCROLL.peek;

export class BottleArt {
  readonly group = new THREE.Group();
  readonly #body = new THREE.Group();
  readonly #cork = corkGroup();
  readonly #scroll = scrollGroup();
  readonly #mouth = new THREE.Object3D();
  readonly #phase: number;
  #isBusy = false;

  constructor({ position, yaw, phase }: BottleSpot) {
    this.#phase = phase;
    this.group.name = 'messageBottle';
    this.group.position.copy(position);
    this.group.rotation.y = yaw;
    this.group.scale.setScalar(SCALE);
    this.#body.position.y = BODY.radius - BURY;
    this.#body.rotation.order = 'ZYX';
    this.#body.rotation.z = REST_TILT;
    this.#mouth.position.x = MOUTH_X;
    this.#cork.position.x = MOUTH_X;
    this.#scroll.position.y = SEALED_SCROLL_Y;
    this.#body.add(glassGroup(), this.#cork, this.#scroll, this.#mouth);
    this.group.add(this.#body);
  }

  spill(): void {
    this.group.add(this.#cork, this.#scroll);
    this.#cork.position.set(...SPILLED.cork.position);
    this.#cork.rotation.set(...SPILLED.cork.rotation);
    this.#scroll.position.set(...SPILLED.scroll.position);
    this.#scroll.scale.set(...SPILLED.scroll.scale);
  }

  mouthPosition(target: THREE.Vector3): THREE.Vector3 {
    this.group.updateMatrixWorld(true);
    return this.#mouth.getWorldPosition(target);
  }

  uncork({ isSealed, onPop }: { isSealed: boolean; onPop: () => void }): void {
    this.#isBusy = true;
    const timeline = gsap.timeline({
      onComplete: () => {
        this.#isBusy = false;
      },
    });
    const tilt = this.#body.rotation;
    const rise = motionSeconds(TIP.rise);
    timeline.to(tilt, { x: 0, z: TIP.angle, duration: rise, ease: 'back.out(2)' }, 0);
    timeline.to(tilt, { z: REST_TILT, duration: motionSeconds(TIP.settle), ease: 'power2.inOut' }, rise);
    if (!isSealed) return;
    this.#popCork(timeline, onPop);
    this.#unroll(timeline);
  }

  #popCork(timeline: gsap.core.Timeline, onPop: () => void): void {
    const [x, y, z] = SPILLED.cork.position;
    const [rotateX, rotateY, rotateZ] = SPILLED.cork.rotation;
    const at = motionSeconds(POP.at);
    const half = motionSeconds(POP.duration) / 2;
    const { position, rotation } = this.#cork;
    timeline.call(
      () => {
        this.group.attach(this.#cork);
        onPop();
      },
      [],
      at,
    );
    timeline.to(position, { x, z, duration: half * 2, ease: 'power1.out' }, at);
    timeline.to(position, { y: y + POP.arc, duration: half, ease: 'power2.out' }, at);
    timeline.to(position, { y, duration: half, ease: 'bounce.out' }, at + half);
    timeline.to(rotation, { x: rotateX, y: rotateY, z: rotateZ, duration: half * 2, ease: 'power1.out' }, at);
  }

  #unroll(timeline: gsap.core.Timeline): void {
    const [x, y, z] = SPILLED.scroll.position;
    const [scaleX, scaleY, scaleZ] = SPILLED.scroll.scale;
    const at = motionSeconds(UNROLL.at);
    const slide = motionSeconds(UNROLL.slide);
    timeline.call(() => this.group.attach(this.#scroll), [], at);
    timeline.to(this.#scroll.position, { x, y, z, duration: slide, ease: 'power2.out' }, at);
    timeline.to(this.#scroll.rotation, { x: 0, y: 0, z: 0, duration: slide, ease: 'power2.out' }, at);
    timeline.to(
      this.#scroll.scale,
      { x: scaleX, y: scaleY, z: scaleZ, duration: motionSeconds(UNROLL.flatten), ease: 'power2.out' },
      at + slide,
    );
  }

  rock(elapsed: number): void {
    if (this.#isBusy) return;
    this.#body.rotation.x = Math.sin(elapsed * ROCK.speed + this.#phase) * ROCK.roll;
  }
}
