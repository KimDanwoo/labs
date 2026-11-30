import { SCHOOL_REST_HEADING } from '@views/walk/config/schoolmate';
import { canvasTexture } from '@views/walk/lib/art';
import { createChild, type ChildLayers } from '@views/walk/lib/child';
import { WALK_CYCLE_DISTANCE } from '@views/walk/lib/motion';
import { lampGlowAt } from '@views/walk/lib/nightLights';
import { characterScale, CHILD_SIZE, sceneX, sceneY } from '@views/walk/lib/perspective';
import { preparePaintingTexture } from '@views/walk/lib/regionPlates';
import { BALL_ROLE, type BallGame } from '@views/walk/model/ballGame';
import { SCHOOL_REGION, SCHOOLMATES, type SchoolmateId, type SchoolRegion } from '@views/walk/model/schoolmateRoster';
import {
  advanceSchoolmate,
  createSchoolmate,
  nearestSchoolmate,
  schoolRegion,
  turnSchoolmate,
  type Schoolmate,
} from '@views/walk/model/schoolmates';
import { characterLayers } from '@views/walk/model/world/appearance';
import type { Point, Region } from '@views/walk/model/world/world';
import * as THREE from 'three';

type Standing = Point & { order: number; id: SchoolmateId };
type SchoolmateActor = {
  spec: (typeof SCHOOLMATES)[number];
  character: ReturnType<typeof createChild>;
  textures: ChildLayers;
  shadow: THREE.Sprite;
  state: Schoolmate | null;
};
type Frame = {
  actorDt?: number;
  region: Region;
  dt: number;
  darkness: number;
  isStill: boolean;
  isRaining: boolean;
  player: Point;
};
type Encounter = { id: SchoolmateId; age: number; isResting: boolean; ball: BallGame | null };

type SchoolmatesScene = {
  readonly standing: readonly Standing[];
  update: (frame: Frame) => void;
  greet: (id: SchoolmateId, player: Point) => Point | null;
  endGreeting: () => void;
  startRest: () => void;
  setBallGame: (frame: BallGame | null) => void;
  dispose: () => void;
};
const CHILD_ORDER = 4;
const DEPTH_ORDER_SCALE = 0.01;
const NIGHT_THRESHOLD = 0.5;
const NPC_STRIDE_DISTANCE = 3.2;
const NPC_SHADOW_WIDTH = 3.4;
const NPC_SHADOW_HEIGHT = 0.85;

function paintShadow(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createRadialGradient(32, 16, 1, 32, 16, 30);
  gradient.addColorStop(0, '#17332b66');
  gradient.addColorStop(1, '#17332b00');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 32);
}

function isCrowdVisible(region: SchoolRegion | null, frame: Frame) {
  return region !== null && frame.darkness < NIGHT_THRESHOLD && !(region === SCHOOL_REGION.yard && frame.isRaining);
}

function placeActor(actor: SchoolmateActor, next: Schoolmate, frame: Frame, ballGame: BallGame | null) {
  const { character, shadow } = actor;
  const size = characterScale(next.position.z) * CHILD_SIZE;
  const order = CHILD_ORDER + (next.position.z - frame.player.z) * DEPTH_ORDER_SCALE;
  character.group.position.set(sceneX(next.position.x), sceneY(next.position.z), 2);
  character.group.scale.setScalar(size);
  character.group.children.forEach((part) => {
    part.renderOrder = order;
  });
  character.update({
    dt: frame.dt,
    travel: next.travel * (WALK_CYCLE_DISTANCE / NPC_STRIDE_DISTANCE),
    heading: next.heading,
    isWalking: next.travel > 0,
    isRunning: false,
    isStill: frame.isStill,
  });
  character.setBallPose({ game: ballGame, role: BALL_ROLE.friend, heading: next.heading, isStill: frame.isStill });
  shadow.position.set(character.group.position.x, character.group.position.y - 0.08, 1);
  shadow.scale.set(NPC_SHADOW_WIDTH * size, NPC_SHADOW_HEIGHT * size, 1);
  return order;
}

function faceEncounter(next: Schoolmate, frame: Frame, isResting: boolean): number {
  const facingPlayer = Math.atan2(frame.player.x - next.position.x, frame.player.z - next.position.z);
  const heading = isResting ? SCHOOL_REST_HEADING : facingPlayer;
  return frame.isStill ? heading : turnSchoolmate(next.heading, heading, frame.actorDt ?? frame.dt);
}

function updateActor(
  actor: SchoolmateActor,
  region: SchoolRegion,
  frame: Frame,
  encounter: Encounter | null,
): Standing | null {
  if (!actor.state) return null;
  const isGreeted = encounter !== null;
  const next = advanceSchoolmate(actor.state, {
    spec: actor.spec,
    region,
    dt: frame.dt,
    isStill: frame.isStill || isGreeted,
    player: frame.player,
  });
  if (encounter) next.heading = faceEncounter(next, frame, encounter.isResting);
  actor.state = next;
  const order = placeActor(actor, next, frame, encounter?.ball ?? null);
  const shouldGreet = encounter && !encounter.isResting && !encounter.ball;
  if (shouldGreet) actor.character.setGreetingPose({ age: encounter.age, isStill: frame.isStill });
  actor.character.setLight(frame.darkness, lampGlowAt(region, next.position));
  return { ...next.position, order, id: actor.spec.id };
}

function disposeActors(scene: THREE.Scene, actors: SchoolmateActor[]) {
  actors.forEach(({ character, textures, shadow }) => {
    scene.remove(character.group, shadow);
    character.dispose();
    textures.body.dispose();
    textures.outfit.dispose();
    shadow.material.dispose();
  });
}

export function createSchoolmates(
  scene: THREE.Scene,
  loader: THREE.TextureLoader,
  onNotice: (message: string) => void,
): SchoolmatesScene {
  const actors: SchoolmateActor[] = [];
  const pending = new Set<string>();
  let currentRegion: SchoolRegion | null = null;
  let isDisposed = false;
  let standing: Standing[] = [];
  let shadowTexture: THREE.CanvasTexture | null = null;
  let greeting: Encounter | null = null;

  function createShadowSprite() {
    shadowTexture ??= canvasTexture(64, 32, paintShadow);
    const shadow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: shadowTexture, transparent: true, depthTest: false }),
    );
    shadow.renderOrder = 3;
    shadow.visible = false;
    return shadow;
  }

  function addActor(spec: SchoolmateActor['spec'], textures: ChildLayers) {
    const character = createChild(textures);
    character.group.visible = false;
    const shadow = createShadowSprite();
    scene.add(character.group, shadow);
    actors.push({
      spec,
      character,
      textures,
      shadow,
      state: currentRegion ? createSchoolmate(spec, currentRegion) : null,
    });
  }

  function loadActor(spec: SchoolmateActor['spec']) {
    const urls = characterLayers(spec);
    void Promise.allSettled([loader.loadAsync(urls.body), loader.loadAsync(urls.outfit)])
      .then(([body, outfit]) => {
        const hasFailedLoad = isDisposed || body.status === 'rejected' || outfit.status === 'rejected';
        if (hasFailedLoad) {
          for (const layer of [body, outfit]) {
            if (layer.status === 'fulfilled') layer.value.dispose();
          }
          if (!isDisposed) throw new Error('Schoolmate artwork unavailable');
          return;
        }
        addActor(spec, {
          body: preparePaintingTexture(body.value),
          outfit: preparePaintingTexture(outfit.value),
          bodyPoseOffsets: urls.bodyPoseOffsets,
        });
      })
      .catch(() => {
        if (!isDisposed) onNotice('친구들 모습을 불러오지 못했어요. 학교에 다시 오면 다시 시도할게요.');
      })
      .finally(() => pending.delete(spec.id));
  }

  function ensureActors() {
    for (const spec of SCHOOLMATES) {
      if (pending.has(spec.id)) continue;
      if (actors.some((actor) => actor.spec.id === spec.id)) continue;
      pending.add(spec.id);
      loadActor(spec);
    }
  }

  function enterRegion(region: SchoolRegion | null) {
    greeting = null;
    currentRegion = region;
    actors.forEach((actor) => {
      actor.state = region ? createSchoolmate(actor.spec, region) : null;
    });
    if (region) ensureActors();
  }

  return {
    get standing(): readonly Standing[] {
      return standing;
    },
    greet(id, player) {
      if (nearestSchoolmate(standing, player) !== id) return null;
      greeting = { id, age: 0, isResting: false, ball: null };
      return standing.find((friend) => friend.id === id) ?? null;
    },
    endGreeting() {
      greeting = null;
    },
    startRest() {
      if (greeting) greeting.isResting = true;
    },
    setBallGame(frame) {
      if (greeting) greeting.ball = frame;
    },
    update(frame: Frame): void {
      const region = schoolRegion(frame.region);
      if (region !== currentRegion) enterRegion(region);
      standing = [];
      if (greeting) greeting.age += frame.actorDt ?? frame.dt;
      const isVisible = isCrowdVisible(region, frame);
      actors.forEach((actor) => {
        actor.character.group.visible = isVisible;
        actor.shadow.visible = isVisible;
        if (!isVisible) return;
        if (!region) return;
        const encounter = greeting?.id === actor.spec.id ? greeting : null;
        const entry = updateActor(actor, region, frame, encounter);
        if (entry) standing.push(entry);
      });
    },
    dispose(): void {
      isDisposed = true;
      disposeActors(scene, actors);
      shadowTexture?.dispose();
      standing = [];
    },
  };
}
