import { color, float, Fn, luminance, mix, positionWorld, step, texture, uniform, uv, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { ISLAND_COLORS } from '@views/drive/lib/engine/game/world/islandMaterials';
import { TRACK } from '@views/drive/lib/engine/game/world/layout/islandLayout';
import { trackSamples } from '@views/drive/lib/engine/game/world/layout/trackPath';
import { stripGeometry } from '@views/drive/lib/engine/game/world/trackGeometry';

type ColorNode = THREE.Node<'vec3'>;
type OverviewUniform = THREE.UniformNode<'float', number>;

const SAMPLE_SPACING = 1;
const ROAD_LIFT = 0.03;
const CURB = {
  width: 0.6,
  lift: 0.06,
  block: 1,
  teal: ISLAND_COLORS.curbTeal,
  cream: ISLAND_COLORS.cream,
} as const;
const ROAD = {
  asphalt: ISLAND_COLORS.asphalt,
  grainFrequency: 0.35,
  grain: 0.06,
  fineFrequency: 2.3,
  fine: 0.1,
  patchFrequency: 0.04,
  patch: 0.04,
  lineCenter: 0.5,
  lineWidth: 0.12,
  lineSoftness: 0.1,
  lineLift: 0.1,
} as const;
const OVERVIEW_DESATURATION = 0.4;

function calmInOverview(tone: ColorNode, overview: OverviewUniform): ColorNode {
  return mix(tone, vec3(luminance(tone)), overview.mul(OVERVIEW_DESATURATION));
}

function roadMaterial(overview: OverviewUniform): MeshDefaultMaterial {
  const { noises } = getGame();
  const colorNode = Fn(() => {
    const grain = texture(noises.perlin, positionWorld.xz.mul(ROAD.grainFrequency)).r.sub(0.5).mul(ROAD.grain);
    const patch = texture(noises.perlin, positionWorld.xz.mul(ROAD.patchFrequency)).r.sub(0.5).mul(ROAD.patch);
    const fine = texture(noises.perlin, positionWorld.xz.mul(ROAD.fineFrequency)).r.sub(0.5).mul(ROAD.fine);
    const line = uv()
      .y.sub(ROAD.lineCenter)
      .abs()
      .smoothstep(ROAD.lineWidth, ROAD.lineWidth + ROAD.lineSoftness)
      .oneMinus();
    const shade = float(1).add(grain).add(patch).add(fine).add(line.mul(ROAD.lineLift));
    return calmInOverview(color(ROAD.asphalt).mul(shade), overview);
  })();
  return new MeshDefaultMaterial({ colorNode, hasLightBounce: false, hasWater: false });
}

function curbMaterial(overview: OverviewUniform): MeshDefaultMaterial {
  const block = step(
    0.5,
    uv()
      .x.div(CURB.block * 2)
      .fract(),
  );
  const colorNode = calmInOverview(mix(color(CURB.teal), color(CURB.cream), block), overview);
  return new MeshDefaultMaterial({ colorNode, hasLightBounce: false, hasWater: false });
}

function trackMesh(name: string, geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.receiveShadow = true;
  return mesh;
}

export class CircuitTrack {
  readonly #overview = uniform(0);

  constructor() {
    const game = getGame();
    const samples = trackSamples(SAMPLE_SPACING);
    const half = TRACK.width / 2;
    const road = stripGeometry(samples, {
      from: { offset: -half, height: ROAD_LIFT },
      to: { offset: half, height: ROAD_LIFT },
    });
    const curbs = [
      [-half - CURB.width, -half],
      [half, half + CURB.width],
    ].map(([from = 0, to = 0]) =>
      stripGeometry(samples, { from: { offset: from, height: CURB.lift }, to: { offset: to, height: CURB.lift } }),
    );
    const material = curbMaterial(this.#overview);
    const meshes = [
      trackMesh('circuitRoad', road, roadMaterial(this.#overview)),
      ...curbs.map((geometry) => trackMesh('circuitCurb', geometry, material)),
    ];
    for (const mesh of meshes) game.objects.add({ model: mesh, updateMaterials: false, castShadow: false });
    game.ticker.events.on('tick', () => this.update(), TICK_ORDER.scenery);
  }

  update(): void {
    this.#overview.value = getGame().view.overview.amount;
  }
}
