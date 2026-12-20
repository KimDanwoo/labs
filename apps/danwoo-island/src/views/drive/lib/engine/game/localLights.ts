import { Fn, If, renderGroup, smoothstep, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { Events } from '@views/drive/lib/engine/game/events';
import { FRAME_UNIFORMS, packColor } from '@views/drive/lib/engine/game/frameUniforms';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import {
  HEADLIGHT,
  type LampLook,
  LIGHT_CAP,
  LIGHT_LIMIT,
  LIGHT_SLOTS,
  LIT_GLOW,
  PLACE_LIGHTS,
  TAIL_LIGHT,
  WRAP,
} from '@views/drive/lib/engine/game/localLightsConfig';
import { headingOf, type LightSpot, nearestLights } from '@views/drive/lib/engine/game/localLightsRules';
import { smoothstep as smoothRamp } from '@views/drive/lib/engine/game/utilities/maths';
import { placedAtOffset } from '@views/drive/lib/engine/game/world/layout/areaPlacement';

type Vec3Node = THREE.Node<'vec3'>;

export interface LightSource {
  anchor: THREE.Vector3;
  offset: THREE.Vector3;
  color: THREE.Color;
  radius: number;
  intensity: number;
}

const EPSILON = 0.001;

type SlotUniform = THREE.UniformNode<'vec4', THREE.Vector4>;

const slots = (): SlotUniform[] =>
  Array.from({ length: LIGHT_SLOTS }, () => uniform(new THREE.Vector4()).setGroup(renderGroup));

export class LocalLights {
  readonly events = new Events<{ lit: [boolean] }>();
  isLit = false;
  readonly #sources: LightSource[] = [];
  readonly #tail: LightSource;
  readonly #spots: LightSpot[] = [];
  readonly #places = slots();
  readonly #colors = slots();
  readonly #count = uniform(0, 'int').setGroup(renderGroup);
  readonly #headPosition = FRAME_UNIFORMS.headPosition;
  readonly #headDirection = FRAME_UNIFORMS.headDirection;
  readonly #headColor = FRAME_UNIFORMS.headColor;
  readonly #headTint = new THREE.Color(HEADLIGHT.color);

  constructor() {
    for (const { area, offset, color, radius, intensity } of PLACE_LIGHTS) {
      this.add({ anchor: placedAtOffset(area, offset), color: new THREE.Color(color), radius, intensity });
    }
    this.#tail = {
      anchor: new THREE.Vector3(),
      offset: new THREE.Vector3(),
      color: new THREE.Color(TAIL_LIGHT.color),
      radius: TAIL_LIGHT.radius,
      intensity: TAIL_LIGHT.intensity,
    };
  }

  add(source: Omit<LightSource, 'offset'> & { offset?: THREE.Vector3 }): LightSource {
    const stored = { ...source, offset: source.offset ?? new THREE.Vector3() };
    this.#sources.push(stored);
    return stored;
  }

  addLamps(references: readonly THREE.Object3D[], look: LampLook): void {
    for (const reference of references) {
      this.add({
        anchor: reference.position,
        offset: new THREE.Vector3(...look.offset).applyQuaternion(reference.quaternion),
        color: new THREE.Color(look.color),
        radius: look.radius,
        intensity: look.intensity,
      });
    }
  }

  lightNode(position: Vec3Node, normal: Vec3Node): Vec3Node {
    return Fn(() => {
      const total = vec3(0).toVar();
      this.#places.forEach((place, index) => {
        const color = this.#colors[index];
        if (!color) return;
        If(this.#count.greaterThan(index), () => {
          const toLight = place.xyz.sub(position);
          const distance = toLight.length();
          const falloff = distance.div(place.w).oneMinus().clamp(0, 1).pow2();
          const facing = normal
            .dot(toLight.div(distance.max(EPSILON)))
            .mul(WRAP)
            .add(1 - WRAP);
          total.addAssign(color.rgb.mul(falloff).mul(facing));
        });
      });

      const isBeamOn = this.#headColor.x.greaterThan(0);
      If(isBeamOn, () => {
        const ahead = position.sub(this.#headPosition.xyz);
        const along = ahead.xz.dot(this.#headDirection.xz);
        const cone = smoothstep(HEADLIGHT.cosOuter, HEADLIGHT.cosInner, along.div(ahead.xz.length().max(EPSILON)));
        const fade = ahead.length().div(HEADLIGHT.range).oneMinus().clamp(0, 1).pow2();
        const start = smoothstep(0, HEADLIGHT.start, along);
        total.addAssign(this.#headColor.xyz.mul(cone).mul(fade).mul(start));
      });
      return total.min(LIGHT_CAP);
    })();
  }

  update(): void {
    const game = getGame();
    const glow = game.dayCycles.numberOf('lampGlow');
    const isLit = glow > LIT_GLOW;
    if (isLit !== this.isLit) {
      this.isLit = isLit;
      this.events.trigger('lit', isLit);
    }
    const isBeamNeeded = glow > 0 && game.has('physicalVehicle') && game.has('player');
    if (isBeamNeeded) this.#placeVehicleLights(glow);
    else this.#headColor.value.setScalar(0);
    this.#fill(glow);
  }

  #placeVehicleLights(glow: number): void {
    const { physicalVehicle, player } = getGame();
    const heading = headingOf(physicalVehicle.quaternion, player.steering * HEADLIGHT.steerLead);
    const { position } = physicalVehicle;
    this.#headDirection.value.set(heading.x, 0, heading.z, 0);
    this.#headPosition.value.set(
      position.x + heading.x * HEADLIGHT.forward,
      position.y + HEADLIGHT.height,
      position.z + heading.z * HEADLIGHT.forward,
      0,
    );
    const beam = smoothRamp(glow, HEADLIGHT.glow[0], HEADLIGHT.glow[1]) * HEADLIGHT.intensity;
    packColor(this.#headColor.value, this.#headTint, beam);

    const body = headingOf(physicalVehicle.quaternion, 0);
    this.#tail.anchor.set(
      position.x + body.x * TAIL_LIGHT.back,
      position.y + TAIL_LIGHT.height,
      position.z + body.z * TAIL_LIGHT.back,
    );
    this.#tail.intensity = player.braking ? TAIL_LIGHT.brakeIntensity : TAIL_LIGHT.intensity;
  }

  #fill(glow: number): void {
    const { view, quality } = getGame();
    if (glow <= 0) {
      this.#count.value = 0;
      return;
    }
    const { position, radius } = view.optimalArea;
    const picked = nearestLights(
      this.#locateSpots(),
      { x: position.x, z: position.z, radius },
      LIGHT_LIMIT[quality.level] - 1,
    );
    let count = this.#writeSlot(0, this.#tail, glow);
    for (const { index, weight } of picked) {
      const source = this.#sources[index];
      if (source) count = this.#writeSlot(count, source, glow * weight);
    }
    this.#count.value = count;
  }

  #locateSpots(): readonly LightSpot[] {
    for (const [index, { anchor, radius }] of this.#sources.entries()) {
      const spot = (this.#spots[index] ??= { x: 0, z: 0, radius });
      spot.x = anchor.x;
      spot.z = anchor.z;
      spot.radius = radius;
    }
    return this.#spots;
  }

  #writeSlot(slot: number, { anchor, offset, radius, color, intensity }: LightSource, glow: number): number {
    const place = this.#places[slot];
    const tint = this.#colors[slot];
    if (!place) return slot;
    if (!tint) return slot;
    const strength = intensity * glow;
    place.value.set(anchor.x + offset.x, anchor.y + offset.y, anchor.z + offset.z, radius);
    tint.value.set(color.r * strength, color.g * strength, color.b * strength, 1);
    return slot + 1;
  }
}
