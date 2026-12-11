import { FULL_DECK_IDS } from '@views/gostop/config/cards';
import { GAME_ACTION, PHASE, SIDE } from '@views/gostop/config/game';
import { STAKES } from '@views/gostop/config/money';
import { STAGES } from '@views/gostop/config/story';
import { isPlainObject } from '@views/gostop/lib/storage';
import type { GameAction, Phase, Side } from '@views/gostop/model/types/gostop';
import type { SavedHand } from '@views/gostop/model/types/playback';

type RawAction = Record<string, unknown>;

const SIDES: readonly unknown[] = Object.values(SIDE);
const STAKE_OPTIONS: readonly unknown[] = [...STAKES, ...STAGES.map((stage) => stage.stake)];
const SORTED_DECK = [...FULL_DECK_IDS].sort((a, b) => a - b);
const SETTLED_PHASES: ReadonlySet<Phase> = new Set([PHASE.READY, PHASE.OVER]);

const isSide = (value: unknown): value is Side => SIDES.includes(value);
const isInteger = (value: unknown): value is number => Number.isSafeInteger(value);
const isIntegerList = (value: unknown): value is number[] => Array.isArray(value) && value.every(isInteger);
const isOptional = <Value>(value: unknown, guard: (raw: unknown) => raw is Value): value is Value | undefined =>
  value === undefined || guard(value);
const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';

function isFullDeck(value: unknown): value is number[] {
  if (!isIntegerList(value)) return false;
  const sorted = [...value].sort((a, b) => a - b);
  return sorted.length === SORTED_DECK.length && sorted.every((card, index) => card === SORTED_DECK[index]);
}

function parseDeal(raw: RawAction): GameAction | null {
  const { deck, carry } = raw;
  const isValid = isFullDeck(deck) && isOptional(carry, isInteger);
  return isValid ? { type: GAME_ACTION.DEAL, deck, carry } : null;
}

function parseTurn(raw: RawAction, side: Side): GameAction | null {
  const { type, card, picks, shake, pick } = raw;
  const hasPicks = isOptional(picks, isIntegerList);
  if (type === GAME_ACTION.PLAY) {
    const isValid = isInteger(card) && hasPicks && isOptional(shake, isBoolean);
    return isValid ? { type, side, card, picks, shake } : null;
  }
  if (type === GAME_ACTION.PASS) return hasPicks ? { type, side, picks } : null;
  if (type === GAME_ACTION.CHOOSE) return isInteger(pick) ? { type, side, pick } : null;
  return null;
}

function parseCall(raw: RawAction, side: Side): GameAction | null {
  const { type, asPi, claim } = raw;
  if (type === GAME_ACTION.GO) return { type, side };
  if (type === GAME_ACTION.STOP) return { type, side };
  if (type === GAME_ACTION.GUKJIN) return isBoolean(asPi) ? { type, side, asPi } : null;
  if (type === GAME_ACTION.CHONGTONG) return isBoolean(claim) ? { type, side, claim } : null;
  return null;
}

function parseAction(raw: unknown): GameAction | null {
  if (!isPlainObject(raw)) return null;
  if (raw.type === GAME_ACTION.DEAL) return parseDeal(raw);
  if (!isSide(raw.side)) return null;
  return parseTurn(raw, raw.side) ?? parseCall(raw, raw.side);
}

const isParsed = (action: GameAction | null): action is GameAction => action !== null;

function parseLog(raw: unknown): GameAction[] | null {
  if (!Array.isArray(raw)) return null;
  const log = raw.map(parseAction);
  return log.every(isParsed) ? log : null;
}

export function parseSavedHand(raw: unknown): SavedHand | null {
  if (!isPlainObject(raw)) return null;
  const { gameId, stake } = raw;
  const log = parseLog(raw.log);
  const isValid = typeof gameId === 'string' && isInteger(stake) && STAKE_OPTIONS.includes(stake) && log !== null;
  return isValid ? { gameId, stake, log } : null;
}

interface HandProgress {
  gameId: string | null;
  phase: Phase;
  log: readonly GameAction[];
  stake: number | null;
}

export function savedHandOf({ gameId, phase, log, stake }: HandProgress): SavedHand | null {
  const isOpenHand = gameId !== null && stake !== null && !SETTLED_PHASES.has(phase);
  return isOpenHand ? { gameId, stake, log } : null;
}
