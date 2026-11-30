import { SIDE } from '@views/gostop/config/game';
import { HALF_MONEY_RATIO, SCENE_BEAT } from '@views/gostop/config/scene';
import { STAGES } from '@views/gostop/config/story';
import { beatSceneOf } from '@views/gostop/lib/sceneSeen';
import { blockedStageOf } from '@views/gostop/lib/story';
import type { Wallet } from '@views/gostop/model/types/money';
import type { SceneBeat, SceneId } from '@views/gostop/model/types/scene';
import type { Stage, StoryState } from '@views/gostop/model/types/story';

const BEAT_PRIORITY: readonly SceneBeat[] = [SCENE_BEAT.RELIEF, SCENE_BEAT.FIRST, SCENE_BEAT.HALF];

function playingStageOf(story: StoryState, prepared: StoryState): Stage | null {
  if (prepared.isFinished) return null;
  const isSameRival = story.seeded === prepared.stage;
  return isSameRival ? (STAGES[prepared.stage] ?? null) : null;
}

function isBrokeLately(wallet: Wallet): boolean {
  const { lastSettlement } = wallet;
  const isMineEmpty = wallet.money[SIDE.ME] === 0;
  const hasLostAll = lastSettlement?.winner === SIDE.COMPUTER && lastSettlement.isAllIn;
  return isMineEmpty || hasLostAll;
}

function isBeatMet(beat: SceneBeat, stage: Stage, wallet: Wallet): boolean {
  const rivalMoney = wallet.money[SIDE.COMPUTER];
  const BEAT_MET: Record<SceneBeat, boolean> = {
    [SCENE_BEAT.FIRST]: rivalMoney < stage.money,
    [SCENE_BEAT.HALF]: rivalMoney <= stage.money * HALF_MONEY_RATIO,
    [SCENE_BEAT.RELIEF]: isBrokeLately(wallet),
  };
  return BEAT_MET[beat];
}

function fallSceneOf(blocked: Stage, wallet: Wallet): SceneId[] {
  return isBrokeLately(wallet) ? [beatSceneOf(SCENE_BEAT.RELIEF, blocked.rival)] : [];
}

function stageScenesOf(story: StoryState, prepared: StoryState, wallet: Wallet): SceneId[] {
  const blocked = blockedStageOf(prepared);
  if (blocked) return fallSceneOf(blocked, wallet);
  const stage = playingStageOf(story, prepared);
  if (!stage) return [];
  return BEAT_PRIORITY.filter((beat) => isBeatMet(beat, stage, wallet)).map((beat) => beatSceneOf(beat, stage.rival));
}

export function beatScenesOf(story: StoryState, prepared: StoryState, wallet: Wallet): SceneId[] {
  return stageScenesOf(story, prepared, wallet).filter((id) => !story.seen.includes(id));
}

const RELIEF_SCENES: ReadonlySet<SceneId> = new Set(STAGES.map(({ rival }) => beatSceneOf(SCENE_BEAT.RELIEF, rival)));

export const isReliefScene = (id: SceneId): boolean => RELIEF_SCENES.has(id);
