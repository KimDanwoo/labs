import gsap from 'gsap';
import type * as THREE from 'three/webgpu';

import type { Area } from '@views/drive/lib/engine/game/world/areas/area';
import {
  COUNT_IN,
  GO_LABEL,
  LIGHT_COUNT,
  LIGHT_STEP,
  startingLightsMesh,
  type CircuitSounds,
  type CountMode,
} from '@views/drive/lib/engine/game/world/areas/circuitConfig';
import type { CountKind } from '@views/drive/lib/engine/game/world/areas/circuitHud';

type CountListener = (label: string, kind: CountKind) => void;

export class CircuitLights {
  readonly #lights: { mesh: THREE.Mesh; red: THREE.Material; green: THREE.Material; baseZ: number };
  readonly #sounds: CircuitSounds;
  readonly #onCount: CountListener;
  #countdown: gsap.core.Timeline | null = null;
  #isPaused = false;

  constructor(game: Area['game'], reference: THREE.Object3D, sounds: CircuitSounds, onCount: CountListener) {
    const mesh = startingLightsMesh(reference);
    const { materials } = game;
    this.#lights = {
      mesh,
      red: materials.get('emissiveOrangeRadialGradient'),
      green: materials.get('emissiveGreenRadialGradient'),
      baseZ: mesh.position.z,
    };
    this.#sounds = sounds;
    this.#onCount = onCount;
  }

  reset(): void {
    this.#countdown?.kill();
    this.#countdown = null;
    this.#lights.mesh.visible = false;
    this.#lights.mesh.material = this.#lights.red;
  }

  start(mode: CountMode, onGreenLight: () => void): void {
    this.reset();
    const lights = this.#lights;
    const { steps, interval } = COUNT_IN[mode];
    const firstLit = LIGHT_COUNT - steps.length + 1;
    const timeline = gsap.timeline({ paused: this.#isPaused });
    for (const [index, label] of steps.entries()) {
      timeline.call(
        () => {
          lights.mesh.visible = true;
          lights.mesh.position.z = lights.baseZ + LIGHT_STEP * (firstLit + index);
          this.#sounds.countdown.play();
          this.#onCount(label, 'ready');
        },
        [],
        index * interval,
      );
    }
    timeline.call(
      () => {
        lights.mesh.material = lights.green;
        this.#sounds.go.play();
        this.#onCount(GO_LABEL, 'go');
        onGreenLight();
      },
      [],
      steps.length * interval,
    );
    this.#countdown = timeline;
  }

  setPaused(isPaused: boolean): void {
    this.#isPaused = isPaused;
    this.#countdown?.paused(isPaused);
  }
}
