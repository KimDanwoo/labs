import { hashBlur } from 'three/addons/tsl/display/hashBlur.js';
import {
  color,
  float,
  Fn,
  If,
  max,
  positionWorld,
  screenUV,
  select,
  uniform,
  vec3,
  vec4,
  viewportSharedTexture,
} from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import type { WorldObject } from '@views/drive/lib/engine/game/objectColliders';
import type { Physical } from '@views/drive/lib/engine/game/physics/physicsTypes';
import { READS_FRAMEBUFFER, warmWhileDetached } from '@views/drive/lib/engine/game/preRenderer';
import { QUALITY, type QualityLevel } from '@views/drive/lib/engine/game/quality';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { lerp, remapClamp } from '@views/drive/lib/engine/game/utilities/maths';
import {
  BLUR,
  FOAM_GLOW,
  ICE_FRICTION,
  ICE_HALF_EXTENT,
  ICE_HALF_THICKNESS,
  ICE_HIDDEN_DEPTH,
  MIN_RATIO,
  THROTTLE_ORDER,
} from '@views/drive/lib/engine/game/world/waterSurfaceConfig';
import { iceNode, ripplesNode, splashesNode } from '@views/drive/lib/engine/game/world/waterSurfaceNodes';

export class WaterSurface {
  readonly ice: WorldObject & { physical: Physical; halfThickness: number };
  readonly iceRatio = uniform(0);
  readonly #ripplesRatio = uniform(1);
  readonly #splashesRatio = uniform(0);
  readonly #blurAmount = uniform(BLUR.amount);
  readonly #mesh: THREE.Mesh;

  constructor() {
    const game = getGame();
    const geometry = new THREE.PlaneGeometry(1, 1, 1, 1);
    geometry.rotateX(-Math.PI * 0.5);
    const materials = {
      [QUALITY.high]: this.#createMaterial(QUALITY.high),
      [QUALITY.low]: this.#createMaterial(QUALITY.low),
    } satisfies Record<QualityLevel, MeshDefaultMaterial>;

    this.#mesh = new THREE.Mesh(geometry, materials[game.quality.level]);
    this.#mesh.scale.setScalar(game.view.optimalArea.radius * 2);
    this.#mesh.position.y = game.water.surfaceElevation;
    this.#mesh.castShadow = true;
    this.#mesh.receiveShadow = true;
    this.#mesh.userData[READS_FRAMEBUFFER] = true;
    game.scene.children.unshift(this.#mesh);
    const lowTwin = new THREE.Mesh(geometry, materials[QUALITY.low]);
    lowTwin.receiveShadow = true;
    warmWhileDetached(lowTwin);
    game.viewport.events.on(
      'throttleChange',
      () => this.#mesh.scale.setScalar(game.view.optimalArea.radius * 2),
      THROTTLE_ORDER,
    );

    this.ice = { ...this.#createIce(), halfThickness: ICE_HALF_THICKNESS };
    game.quality.events.on('change', (level) => {
      this.#mesh.material = materials[level];
    });
    game.ticker.events.on('tick', () => this.update(), TICK_ORDER.waterSurface);
  }

  #createIce(): WorldObject & { physical: Physical } {
    const game = getGame();
    const physical = game.physics.getPhysical({
      type: 'kinematicPositionBased',
      position: new THREE.Vector3(0, game.water.surfaceElevation - ICE_HALF_THICKNESS, 0),
      frictionRule: 'min',
      friction: 0.02,
      enabled: false,
      colliders: [{ shape: 'cuboid', parameters: [ICE_HALF_EXTENT, ICE_HALF_THICKNESS, ICE_HALF_EXTENT] }],
    });
    return { visual: null, physical, needsUpdate: false, isResetting: false };
  }

  #detailsMask(): THREE.Node<'float'> {
    const { terrain } = getGame();
    const shoreEdge = uniform(0.17);
    return Fn(() => {
      const terrainData = terrain.terrainNode(positionWorld.xz);
      const value = float(0).toVar();
      If(this.#ripplesRatio.greaterThan(MIN_RATIO), () => {
        value.assign(max(value, ripplesNode(terrainData, this.#ripplesRatio)));
      });
      If(this.iceRatio.greaterThan(MIN_RATIO), () => {
        value.assign(max(value, iceNode(terrainData, this.iceRatio)));
      });
      If(this.#splashesRatio.greaterThan(MIN_RATIO), () => {
        value.assign(max(value, splashesNode(this.#splashesRatio)));
      });
      value.assign(max(value, shoreEdge.step(terrainData.b)));
      return value;
    })();
  }

  #createMaterial(level: QualityLevel): MeshDefaultMaterial {
    const material = new MeshDefaultMaterial({
      depthWrite: false,
      colorNode: color(0xffffff).rgb,
      emissiveNode: color(FOAM_GLOW.color).mul(getGame().lighting.plankton).mul(FOAM_GLOW.strength).rgb,
      alphaNode: this.#detailsMask(),
      alphaTest: 0,
      hasCoreShadows: false,
      hasDropShadows: true,
      hasLightBounce: false,
      hasFog: true,
      hasWater: false,
      transparent: true,
    });
    material.maskShadowNode = this.#detailsMask().greaterThan(0.5);
    if (level === QUALITY.high) material.outputNode = this.#blurred(material.shadedOutput);
    return material;
  }

  #blurred(baseOutput: THREE.Node<'vec4'>): THREE.Node {
    return Fn(() => {
      const blurred = vec3(
        hashBlur(viewportSharedTexture(screenUV), this.#blurAmount, {
          repeats: BLUR.repeats,
          premultipliedAlpha: true,
        }),
      );
      return select(baseOutput.a.lessThan(0.5), blurred, vec4(baseOutput.rgb, 1));
    })();
  }

  update(): void {
    const { weather, view, water, objects } = getGame();
    this.#ripplesRatio.value = remapClamp(weather.temperature.value, [0, -3], [1, 0]);
    this.iceRatio.value = remapClamp(weather.temperature.value, [0, -5], [0, 1]);
    this.#splashesRatio.value = weather.rain.value ** 2;

    this.#blurAmount.value = lerp(BLUR.amount, BLUR.overview, view.overview.amount);
    this.#mesh.position.x = view.optimalArea.position.x;
    this.#mesh.position.z = view.optimalArea.position.z;
    this.#mesh.renderOrder = 1;

    const { physical } = this.ice;
    const ratio = this.iceRatio.value;
    physical.body.collider(0).setFriction(lerp(ICE_FRICTION.melted, ICE_FRICTION.frozen, ratio));
    physical.body.setNextKinematicTranslation({
      x: 0,
      y: lerp(ICE_HIDDEN_DEPTH - ICE_HALF_THICKNESS, water.surfaceElevation - ICE_HALF_THICKNESS, ratio),
      z: 0,
    });
    const isEnabled = physical.body.isEnabled();
    const shouldEnableIce = ratio > 0 && !isEnabled;
    const shouldDisableIce = ratio <= 0 && isEnabled;
    if (shouldEnableIce) objects.enable(this.ice);
    else if (shouldDisableIce) objects.disable(this.ice);
  }
}
