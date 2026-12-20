import { max, mix, positionWorld, rangeFogFactor, renderGroup, uniform, vec2, viewportUV } from 'three/tsl';

import { FRAME_UNIFORMS, packColor } from '@views/drive/lib/engine/game/frameUniforms';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';

const FLIGHT_FOG_PUSH = 1.3;
const AREA_EDGE = { start: 0.84, end: 0.98 } as const;

export class Fog {
  readonly game = getGame();
  readonly colorA = FRAME_UNIFORMS.fogColorA.xyz;
  readonly colorB = FRAME_UNIFORMS.fogColorB.xyz;
  readonly radialCenter = uniform(vec2(0, 0)).setGroup(renderGroup);
  readonly radialStart = uniform(0).setGroup(renderGroup);
  readonly radialEnd = uniform(1).setGroup(renderGroup);
  readonly color = mix(
    this.colorA,
    this.colorB,
    vec2(viewportUV.xy).sub(this.radialCenter).length().smoothstep(this.radialStart, this.radialEnd),
  );
  readonly near = FRAME_UNIFORMS.fogNear;
  readonly far = FRAME_UNIFORMS.fogFar;
  readonly areaCenter = FRAME_UNIFORMS.fogAreaCenter;
  readonly areaRadius = FRAME_UNIFORMS.fogAreaRadius;
  readonly strength = max(
    rangeFogFactor(this.near, this.far),
    positionWorld.xz
      .sub(this.areaCenter)
      .length()
      .smoothstep(this.areaRadius.mul(AREA_EDGE.start), this.areaRadius.mul(AREA_EDGE.end)),
  );

  constructor() {
    this.game.scene.backgroundNode = this.color;
    this.update();
    this.game.ticker.events.on('tick', () => this.update(), TICK_ORDER.fog);
  }

  update(): void {
    const { nearDistance, farDistance, radius, position } = this.game.view.optimalArea;
    const { dayCycles, view } = this.game;
    const amplitude = farDistance - nearDistance;
    const lift = view.flightLift * FLIGHT_FOG_PUSH;
    this.areaCenter.value.set(position.x, position.z);
    this.areaRadius.value = radius;
    packColor(FRAME_UNIFORMS.fogColorA.value, dayCycles.colorOf('fogColorA'));
    packColor(FRAME_UNIFORMS.fogColorB.value, dayCycles.colorOf('fogColorB'));
    this.near.value = nearDistance + lift + dayCycles.numberOf('fogNearRatio') * amplitude;
    this.far.value = nearDistance + lift + dayCycles.numberOf('fogFarRatio') * amplitude;
  }
}
