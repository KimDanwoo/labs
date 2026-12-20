import { childFacing } from '@views/walk/lib/atlas';
import { FISHING_PHASE, type FishingFrame } from '@views/walk/lib/fishing';
import { advanceMotion, createMotion, crossedFootfall } from '@views/walk/lib/motion';
import { lightSprite } from '@views/walk/lib/nightLights';
import type { BallGame, BallRole } from '@views/walk/model/ballGame';
import { ballPose } from '@views/walk/model/ballMotion';
import { CHARACTER_RIG, type BodyPoseOffsets } from '@views/walk/model/world/appearance';
import * as THREE from 'three';

export type ChildLayers = { body: THREE.Texture; outfit: THREE.Texture; bodyPoseOffsets?: BodyPoseOffsets };
type ChildFrame = {
  dt: number;
  travel: number;
  heading: number;
  isWalking: boolean;
  isRunning: boolean;
  isStill: boolean;
  isSitting?: boolean;
  jumpHeight?: number;
  landing?: number;
};
type CompanionPose = { age: number; isStill: boolean };
type FishingPose = { frame: FishingFrame | null; elapsed: number; isStill: boolean };
type BallPose = { game: BallGame | null; role: BallRole; heading: number; isStill: boolean };
type ChildCharacter = {
  group: THREE.Group;
  setOutfit: (next: THREE.Texture) => void;
  setOpacity: (value: number) => void;
  update: (frame: ChildFrame) => { hasStepped: boolean };
  setGreetingPose: (pose: CompanionPose) => void;
  setCompanionPose: (pose: CompanionPose) => void;
  setFishingPose: (pose: FishingPose) => void;
  setBallPose: (pose: BallPose) => void;
  setLight: (darkness: number, glow: number) => void;
  dispose: () => void;
};

const GREETING_SECONDS = 0.68;
const GREETING_TILT = 0.095;
const GREETING_DIP = 0.13;
const SEATED_HEIGHT_RATIO = 0.92;

function nodCharacter({ age, isStill }: CompanionPose, facing: number, sprites: THREE.Sprite[]): void {
  const canNod = !isStill && age >= 0 && age < GREETING_SECONDS;
  if (!canNod) return;
  const bend = Math.sin((age / GREETING_SECONDS) * Math.PI) ** 2;
  const side = Math.sin((facing * Math.PI) / 2);
  sprites.forEach((sprite) => {
    sprite.material.rotation -= side * bend * GREETING_TILT;
    sprite.scale.y -= bend * GREETING_DIP;
  });
}

export function createChild(initialLayers: ChildLayers): ChildCharacter {
  const layers = { body: initialLayers.body, outfit: initialLayers.outfit };
  const bodyPoseOffsets = initialLayers.bodyPoseOffsets ?? {};
  const group = new THREE.Group();
  const bodyMaterial = new THREE.SpriteMaterial({ map: layers.body, depthWrite: false });
  const outfitMaterial = new THREE.SpriteMaterial({ map: layers.outfit, depthWrite: false });
  const materials = [outfitMaterial, bodyMaterial];
  const sprites = materials.map((material) => {
    const sprite = new THREE.Sprite(material);
    sprite.center.set(0.5, CHARACTER_RIG.footInset / (CHARACTER_RIG.height / CHARACTER_RIG.rows));
    sprite.scale.set(7.8, 10.4, 1);
    group.add(sprite);
    return sprite;
  });
  Object.values(layers).forEach((atlas) => {
    atlas.repeat.set(1 / CHARACTER_RIG.columns, 1 / CHARACTER_RIG.rows);
    atlas.offset.set(0, (CHARACTER_RIG.rows - 1) / CHARACTER_RIG.rows);
  });
  const motion = createMotion();
  let facing = 0;
  let time = 0;
  let frame = -1;
  return {
    group,
    setOutfit(next: THREE.Texture) {
      layers.outfit = next;
      next.repeat.copy(layers.body.repeat);
      next.offset.copy(layers.body.offset);
      outfitMaterial.map = next;
      outfitMaterial.needsUpdate = true;
    },
    setOpacity(value: number) {
      materials.forEach((material) => {
        material.opacity = value;
      });
      sprites.forEach((sprite) => {
        sprite.visible = value > 0.001;
      });
    },
    update(frameData: ChildFrame) {
      const { dt, travel, heading, isWalking: walking, isRunning: running, isStill: reducedMotion } = frameData;
      const { jumpHeight = 0, landing = 0 } = frameData;
      time += dt;
      const previousPhase = motion.phase;
      const m = advanceMotion(motion, dt, travel, heading, running, walking);
      facing = childFacing(facing, heading);
      const column = atlasColumn(frameData, m.phase);
      const nextFrame = facing * CHARACTER_RIG.columns + column;
      if (frame !== nextFrame) {
        Object.values(layers).forEach((atlas) =>
          atlas.offset.set(column / CHARACTER_RIG.columns, (CHARACTER_RIG.rows - 1 - facing) / CHARACTER_RIG.rows),
        );
        sprites.forEach((sprite) => {
          if (sprite.material !== bodyMaterial) return;
          sprite.center.y =
            (CHARACTER_RIG.footInset + (bodyPoseOffsets[nextFrame] ?? 0)) / (CHARACTER_RIG.height / CHARACTER_RIG.rows);
        });
        frame = nextFrame;
      }
      materials.forEach((material) => {
        material.rotation = reducedMotion ? 0 : -Math.sin((facing * Math.PI) / 2) * m.run * m.energy * 0.045;
      });
      const squash = reducedMotion ? 0 : landing * 0.045;
      const posture = frameData.isSitting ? SEATED_HEIGHT_RATIO : 1;
      sprites.forEach((sprite) => {
        sprite.scale.set(7.8 * (1 + squash * 0.4), 10.4 * (1 - squash) * posture, 1);
        sprite.position.y = reducedMotion ? 0 : Math.sin(time * 2.2) * 0.015 * (1 - m.energy);
      });
      return { hasStepped: walking && jumpHeight <= 0 && crossedFootfall(previousPhase, m.phase) };
    },
    setGreetingPose: (pose) => nodCharacter(pose, facing, sprites),
    setCompanionPose({ age, isStill: reducedMotion }: CompanionPose) {
      if (reducedMotion) return;
      if (age >= 2.4) return;
      const lean = Math.sin(Math.min(1, age / 2.4) * Math.PI) * 0.09;
      materials.forEach((material) => {
        material.rotation = lean;
      });
      sprites.forEach((sprite) => sprite.scale.set(7.8, 10.4 * (1 - lean * 0.5), 1));
    },
    setFishingPose({ frame, elapsed, isStill: reducedMotion }: FishingPose) {
      if (!frame) return;
      if (reducedMotion) return;
      const isFighting = frame.phase === FISHING_PHASE.fighting;
      const isCasting = frame.phase === FISHING_PHASE.casting;
      let lean = 0.015;
      if (isCasting) lean = Math.sin(elapsed * 7) * 0.08;
      if (isFighting) lean = (frame.isReeling ? 0.1 : 0.025) * (0.5 + frame.tension / 100);
      if (frame.phase === FISHING_PHASE.caught) lean = elapsed < 1.5 ? Math.sin(elapsed * 10) * 0.045 : 0;
      materials.forEach((material) => {
        material.rotation = lean;
      });
      sprites.forEach((sprite) => {
        sprite.scale.set(7.8, 10.4 * (1 - Math.abs(lean) * 0.2), 1);
        const isReelingFight = isFighting && frame.isReeling;
        sprite.position.y = isReelingFight ? Math.sin(elapsed * 14) * 0.06 : 0;
      });
    },
    setBallPose(pose) {
      const { lean, compression } = ballPose(pose);
      materials.forEach((material) => {
        material.rotation += lean * Math.sin(pose.heading);
      });
      sprites.forEach((sprite) => {
        sprite.scale.y *= compression;
      });
    },
    setLight: (darkness, glow) => materials.forEach((material) => lightSprite(material.color, darkness, glow)),
    dispose() {
      materials.forEach((material) => material.dispose());
    },
  };
}

const AIR_COLUMN = 7;
const STAND_COLUMN = 0;
const WALK_FRAMES = 6;

function atlasColumn({ isSitting, jumpHeight = 0, isWalking, isStill }: ChildFrame, phase: number) {
  const hasBentLegs = isSitting || jumpHeight > 0;
  if (hasBentLegs) return AIR_COLUMN;
  const isStepping = isWalking && !isStill;
  if (!isStepping) return STAND_COLUMN;
  return 1 + (Math.floor((phase / (Math.PI * 2)) * WALK_FRAMES) % WALK_FRAMES);
}
