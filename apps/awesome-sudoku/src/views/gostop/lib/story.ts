import { SIDE } from '@views/gostop/config/game';
import { NO_CARRY } from '@views/gostop/config/score';
import { FREE_RIVAL, RIVAL_ID, STAGES, STORY_RELIEF_POINTS } from '@views/gostop/config/story';
import { readyWallet } from '@views/gostop/lib/money';
import { parseSeen } from '@views/gostop/lib/sceneSeen';
import { isPlainObject } from '@views/gostop/lib/storage';
import type { Level } from '@views/gostop/model/types/ai';
import type { Wallet } from '@views/gostop/model/types/money';
import type {
  PreparedTable,
  RivalId,
  Stage,
  StageClear,
  StoryState,
  TableSetup,
} from '@views/gostop/model/types/story';

export const INITIAL_STORY: StoryState = {
  stage: 0,
  seeded: null,
  isFinished: false,
  freeRival: FREE_RIVAL,
  seen: [],
};

const RIVAL_IDS: ReadonlySet<unknown> = new Set(Object.values(RIVAL_ID));

const isRivalId = (value: unknown): value is RivalId => RIVAL_IDS.has(value);
const isStageIndex = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) < STAGES.length;
const isSeed = (value: unknown): value is number | null => value === null || isStageIndex(value);

export function parseStory(raw: unknown): StoryState {
  if (!isPlainObject(raw)) return INITIAL_STORY;
  const { stage, seeded, isFinished, freeRival, seen } = raw;
  const isValid = isStageIndex(stage) && isSeed(seeded) && typeof isFinished === 'boolean' && isRivalId(freeRival);
  if (!isValid) return INITIAL_STORY;
  return { stage, seeded, isFinished, freeRival, seen: parseSeen(seen, stage, isFinished) };
}

export const stageOf = (story: StoryState): Stage | null => (story.isFinished ? null : (STAGES[story.stage] ?? null));

function isStageBeaten(story: StoryState, wallet: Wallet): boolean {
  const isSeeded = !story.isFinished && story.seeded === story.stage;
  return isSeeded && wallet.money[SIDE.COMPUTER] === 0;
}

export function stageClearOf(story: StoryState, wallet: Wallet): StageClear | null {
  const stage = stageOf(story);
  if (!stage) return null;
  if (!isStageBeaten(story, wallet)) return null;
  return { cleared: stage.rival, next: STAGES[story.stage + 1]?.rival ?? null };
}

function advancedStory(story: StoryState, wallet: Wallet): StoryState {
  if (!isStageBeaten(story, wallet)) return story;
  const next = story.stage + 1;
  return next < STAGES.length ? { ...story, stage: next } : { ...story, isFinished: true };
}

function seededWallet(wallet: Wallet, stage: Stage, shouldSeed: boolean): Wallet {
  const isMineEmpty = wallet.money[SIDE.ME] === 0;
  const isUnchanged = !shouldSeed && !isMineEmpty;
  if (isUnchanged) return wallet;
  return {
    ...wallet,
    money: {
      [SIDE.ME]: isMineEmpty ? stage.stake * STORY_RELIEF_POINTS : wallet.money[SIDE.ME],
      [SIDE.COMPUTER]: shouldSeed ? stage.money : wallet.money[SIDE.COMPUTER],
    },
    refills: wallet.refills + (isMineEmpty ? 1 : 0),
    carry: NO_CARRY,
  };
}

export function preparedTable(story: StoryState, wallet: Wallet): PreparedTable {
  const advanced = advancedStory(story, wallet);
  const stage = stageOf(advanced);
  if (!stage) return { story: advanced, wallet: readyWallet(wallet) };
  const shouldSeed = advanced.seeded !== advanced.stage;
  const seeded = shouldSeed ? { ...advanced, seeded: advanced.stage } : advanced;
  return { story: seeded, wallet: seededWallet(wallet, stage, shouldSeed) };
}

export function tableSetupOf(story: StoryState, wallet: Wallet, freeLevel: Level): TableSetup {
  const stage = stageOf(story);
  if (!stage) return { rival: story.freeRival, level: freeLevel, stake: wallet.stake, stage: null };
  return { rival: stage.rival, level: stage.level, stake: stage.stake, stage: story.stage };
}

export function withFreeRival(story: StoryState, rival: RivalId): StoryState {
  const canPick = story.isFinished && isRivalId(rival) && rival !== story.freeRival;
  return canPick ? { ...story, freeRival: rival } : story;
}
