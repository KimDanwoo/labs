import { SIDE } from '@views/gostop/config/game';
import { MONEY_LIMIT } from '@views/gostop/config/money';
import { NO_CARRY } from '@views/gostop/config/score';
import {
  FREE_RIVAL,
  REMATCH_MONEY_RATIO,
  RIVAL_ID,
  STAGES,
  STORY_RELIEF_POINTS,
  STORY_TIP_RATIO,
} from '@views/gostop/config/story';
import { readyWallet } from '@views/gostop/lib/money';
import { parseSeen } from '@views/gostop/lib/sceneSeen';
import { isPlainObject } from '@views/gostop/lib/storage';
import type { Level } from '@views/gostop/model/types/ai';
import type { Wallet } from '@views/gostop/model/types/money';
import type {
  KeptMoney,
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
  kept: {},
};

const RIVAL_IDS: ReadonlySet<unknown> = new Set(Object.values(RIVAL_ID));

const isRivalId = (value: unknown): value is RivalId => RIVAL_IDS.has(value);
const isStageIndex = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) < STAGES.length;
const isSeed = (value: unknown): value is number | null => value === null || isStageIndex(value);

function keptMoneyOf(raw: unknown, index: number, current: number): number | null {
  const isAhead = index > current;
  const isAmount = Number.isInteger(raw) && Number(raw) > 0 && Number(raw) <= MONEY_LIMIT;
  const isKept = isAhead && isAmount;
  return isKept ? Number(raw) : null;
}

function parseKept(raw: unknown, current: number): KeptMoney {
  if (!isPlainObject(raw)) return {};
  const entries = STAGES.flatMap(({ rival }, index) => {
    const money = keptMoneyOf(raw[rival], index, current);
    return money === null ? [] : [[rival, money] as const];
  });
  return Object.fromEntries(entries);
}

export function parseStory(raw: unknown): StoryState {
  if (!isPlainObject(raw)) return INITIAL_STORY;
  const { stage, seeded, isFinished, freeRival, seen, kept } = raw;
  const isValid = isStageIndex(stage) && isSeed(seeded) && typeof isFinished === 'boolean' && isRivalId(freeRival);
  if (!isValid) return INITIAL_STORY;
  return {
    stage,
    seeded,
    isFinished,
    freeRival,
    seen: parseSeen(seen, stage, isFinished),
    kept: isFinished ? {} : parseKept(kept, stage),
  };
}

export const stageOf = (story: StoryState): Stage | null => (story.isFinished ? null : (STAGES[story.stage] ?? null));

export function blockedStageOf(story: StoryState): Stage | null {
  if (story.isFinished) return null;
  const next = STAGES[story.stage + 1];
  const isBlocked = next !== undefined && story.kept[next.rival] !== undefined;
  return isBlocked ? next : null;
}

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

export function willFallBack(story: StoryState, wallet: Wallet): boolean {
  const isPlaying = !story.isFinished && story.seeded === story.stage;
  const hasStageBehind = story.stage > 0;
  const isBroke = wallet.money[SIDE.ME] === 0 && wallet.money[SIDE.COMPUTER] > 0;
  return isPlaying && hasStageBehind && isBroke;
}

function fallenStory(story: StoryState, wallet: Wallet): StoryState {
  const blocked = STAGES[story.stage];
  const canFall = blocked !== undefined && willFallBack(story, wallet);
  if (!canFall) return story;
  return {
    ...story,
    stage: story.stage - 1,
    kept: { ...story.kept, [blocked.rival]: wallet.money[SIDE.COMPUTER] },
  };
}

export const tipMoneyOf = (stage: Stage): number => Math.round(stage.money * STORY_TIP_RATIO);

function rivalSeedOf(story: StoryState, stage: Stage): number {
  const kept = story.kept[stage.rival];
  if (kept !== undefined) return kept;
  return blockedStageOf(story) ? Math.round(stage.money * REMATCH_MONEY_RATIO) : stage.money;
}

function seatedStory(story: StoryState, stage: Stage): StoryState {
  const kept = Object.fromEntries(Object.entries(story.kept).filter(([rival]) => rival !== stage.rival));
  return { ...story, seeded: story.stage, kept };
}

interface Refill {
  mine: number | null;
  rival: number | null;
}

function refilledWallet(wallet: Wallet, refill: Refill): Wallet {
  const isUnchanged = refill.mine === null && refill.rival === null;
  if (isUnchanged) return wallet;
  return {
    ...wallet,
    money: {
      [SIDE.ME]: refill.mine ?? wallet.money[SIDE.ME],
      [SIDE.COMPUTER]: refill.rival ?? wallet.money[SIDE.COMPUTER],
    },
    refills: wallet.refills + (refill.mine === null ? 0 : 1),
    carry: NO_CARRY,
  };
}

function reliefMoneyOf(wallet: Wallet, stage: Stage, hasFallen: boolean): number | null {
  if (wallet.money[SIDE.ME] !== 0) return null;
  return hasFallen ? tipMoneyOf(stage) : stage.stake * STORY_RELIEF_POINTS;
}

export function preparedTable(story: StoryState, wallet: Wallet): PreparedTable {
  const advanced = advancedStory(story, wallet);
  const moved = advanced === story ? fallenStory(story, wallet) : advanced;
  const stage = stageOf(moved);
  if (!stage) return { story: moved, wallet: readyWallet(wallet) };
  const shouldSeed = moved.seeded !== moved.stage;
  const hasFallen = moved.stage < story.stage;
  const refill: Refill = {
    mine: reliefMoneyOf(wallet, stage, hasFallen),
    rival: shouldSeed ? rivalSeedOf(moved, stage) : null,
  };
  return { story: shouldSeed ? seatedStory(moved, stage) : moved, wallet: refilledWallet(wallet, refill) };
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
