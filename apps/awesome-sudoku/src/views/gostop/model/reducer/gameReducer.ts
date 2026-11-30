import { CARDS_PER_MONTH } from '@views/gostop/config/cards';
import { GAME_ACTION, PHASE, SIDE, TURN_EVENT } from '@views/gostop/config/game';
import { CARRY_STEPS, NO_CARRY, WIN_SCORE } from '@views/gostop/config/score';
import { isBonus, monthOf, rivalOf } from '@views/gostop/lib/cards';
import { dealTable, hasFullMonth } from '@views/gostop/lib/deck';
import { betterGukjin, hasGukjin, withGukjin } from '@views/gostop/lib/gukjin';
import { bombPassesFor, movesLeft } from '@views/gostop/lib/moves';
import { NO_PPUK, ppukAfter, ppukEventsOf } from '@views/gostop/lib/ppuk';
import { chongtongResult, drawResult, scoreOf, threePpukResult, winResult } from '@views/gostop/lib/score';
import { leadOf, nextChoice, PASS_LEAD, resolveBonus, resolveTurn } from '@views/gostop/lib/turn';
import type { GameAction, GameState, Lead, Side } from '@views/gostop/model/types/gostop';

const NO_GO = { [SIDE.ME]: 0, [SIDE.COMPUTER]: 0 };
const NO_SHAKES = { [SIDE.ME]: [], [SIDE.COMPUTER]: [] };
const SEATS: readonly Side[] = [SIDE.ME, SIDE.COMPUTER];
const FULL_BOMB_SHAKES = 2;

export const INITIAL_STATE: GameState = {
  phase: PHASE.READY,
  table: {
    hands: { [SIDE.ME]: [], [SIDE.COMPUTER]: [] },
    floor: [],
    deck: [],
    captured: { [SIDE.ME]: [], [SIDE.COMPUTER]: [] },
  },
  turn: SIDE.ME,
  goCount: NO_GO,
  goScore: NO_GO,
  shakes: NO_SHAKES,
  passes: NO_GO,
  ppuk: NO_PPUK,
  carry: NO_CARRY,
  lastTurn: null,
  pending: null,
  result: null,
};

export const chongtongHolders = (state: GameState): Side[] =>
  SEATS.filter((side) => hasFullMonth(state.table.hands[side]));

function deal(deck: readonly number[], carry: number = NO_CARRY): GameState {
  const dealt: GameState = {
    ...INITIAL_STATE,
    phase: PHASE.PLAY,
    table: dealTable(deck),
    carry: CARRY_STEPS.includes(carry) ? carry : NO_CARRY,
  };
  const [holder] = chongtongHolders(dealt);
  return holder ? { ...dealt, phase: PHASE.CHONGTONG, turn: holder } : dealt;
}

const scoreNow = (state: GameState, side: Side): number => scoreOf(state.table.captured[side]).total;

const stop = (state: GameState, side: Side): GameState => ({
  ...state,
  phase: PHASE.OVER,
  result: winResult(state, side),
});

function canDecide(state: GameState, side: Side): boolean {
  const score = scoreNow(state, side);
  return score >= WIN_SCORE && score > state.goScore[side];
}

function withCaptured(state: GameState, side: Side, captured: readonly number[]): GameState {
  if (captured === state.table.captured[side]) return state;
  return { ...state, table: { ...state.table, captured: { ...state.table.captured, [side]: captured } } };
}

function settledGukjin(state: GameState, side: Side): GameState {
  const captured = state.table.captured[side];
  if (side === SIDE.COMPUTER) return withCaptured(state, side, betterGukjin(captured, true));
  if (canDecide(state, side)) return state;
  const better = withCaptured(state, side, betterGukjin(captured, false));
  return canDecide(better, side) ? better : state;
}

function afterTurn(played: GameState, side: Side): GameState {
  const state = settledGukjin(played, side);
  if (canDecide(state, side)) {
    const isOutOfMoves = movesLeft(state, side) === 0;
    return isOutOfMoves ? stop(state, side) : { ...state, phase: PHASE.DECIDE };
  }
  const isOver = movesLeft(state, side) + movesLeft(state, rivalOf(side)) === 0;
  if (isOver) return { ...state, phase: PHASE.OVER, result: drawResult(state) };
  return { ...state, turn: rivalOf(side) };
}

interface Play {
  side: Side;
  lead: Lead;
  picks: readonly number[];
}

function passesAfter(passes: number, lead: Lead): number {
  if (lead.cards.length === 0) return passes - 1;
  return lead.event === TURN_EVENT.BOMB ? passes + bombPassesFor(lead.cards.length) : passes;
}

function shakesAfter(shaken: readonly number[], lead: Lead): readonly number[] {
  const [card] = lead.cards;
  const isNewShake = lead.event !== null && card !== undefined && !shaken.includes(monthOf(card));
  if (!isNewShake) return shaken;
  const count = lead.cards.length === CARDS_PER_MONTH ? FULL_BOMB_SHAKES : 1;
  return [...shaken, ...Array.from({ length: count }, () => monthOf(card))];
}

function resolvePlay(state: GameState, { side, lead, picks }: Play): GameState {
  const choice = nextChoice(state.table, lead.cards, picks);
  if (choice) return { ...state, phase: PHASE.CHOOSE, pending: { lead, picks, choice } };
  const { table, report: matched } = resolveTurn(state.table, side, lead, picks, state.ppuk.stacks);
  const report = { ...matched, events: [...matched.events, ...ppukEventsOf(state.ppuk, side, matched.events)] };
  const played: GameState = {
    ...state,
    phase: PHASE.PLAY,
    table,
    lastTurn: report,
    pending: null,
    shakes: { ...state.shakes, [side]: shakesAfter(state.shakes[side], lead) },
    passes: { ...state.passes, [side]: passesAfter(state.passes[side], lead) },
    ppuk: ppukAfter(state.ppuk, side, report, table.floor),
  };
  const isThreePpuk = report.events.includes(TURN_EVENT.THREE_PPUK);
  if (isThreePpuk) return { ...played, phase: PHASE.OVER, result: threePpukResult(played, side) };
  return afterTurn(played, side);
}

const isOnTurn = (state: GameState, side: Side): boolean => state.phase === PHASE.PLAY && state.turn === side;

function playBonus(state: GameState, side: Side, card: number): GameState {
  const { table, report } = resolveBonus(state.table, side, card);
  const played: GameState = { ...state, table, lastTurn: report };
  return movesLeft(played, side) === 0 ? afterTurn(played, side) : played;
}

type PlayAction = Extract<GameAction, { type: typeof GAME_ACTION.PLAY }>;

function play(state: GameState, { side, card, picks = [], shake }: PlayAction): GameState {
  const isAllowed = isOnTurn(state, side) && state.table.hands[side].includes(card);
  if (!isAllowed) return state;
  if (isBonus(card)) return playBonus(state, side, card);
  return resolvePlay(state, { side, lead: leadOf(state.table, side, card, state.shakes[side], shake), picks });
}

function pass(state: GameState, side: Side, picks: readonly number[]): GameState {
  const isAllowed = isOnTurn(state, side) && state.passes[side] > 0 && state.table.deck.length > 0;
  return isAllowed ? resolvePlay(state, { side, lead: PASS_LEAD, picks }) : state;
}

function choose(state: GameState, side: Side, pick: number): GameState {
  const { pending } = state;
  const isChoosing = state.phase === PHASE.CHOOSE && state.turn === side && pending !== null;
  if (!isChoosing) return state;
  if (!pending.choice.options.includes(pick)) return state;
  return resolvePlay(state, { side, lead: pending.lead, picks: [...pending.picks, pick] });
}

const isDeciding = (state: GameState, side: Side): boolean => state.phase === PHASE.DECIDE && state.turn === side;

function go(state: GameState, side: Side): GameState {
  if (!isDeciding(state, side)) return state;
  return {
    ...state,
    phase: PHASE.PLAY,
    turn: rivalOf(side),
    goCount: { ...state.goCount, [side]: state.goCount[side] + 1 },
    goScore: { ...state.goScore, [side]: scoreNow(state, side) },
  };
}

function setGukjin(state: GameState, side: Side, asPi: boolean): GameState {
  const isMyCall = isOnTurn(state, side) || isDeciding(state, side);
  const canSet = isMyCall && hasGukjin(state.table.captured[side]);
  if (!canSet) return state;
  const next = withCaptured(state, side, withGukjin(state.table.captured[side], asPi));
  const isStillDeciding = state.phase !== PHASE.DECIDE || canDecide(next, side);
  return isStillDeciding ? next : state;
}

function callChongtong(state: GameState, side: Side, claim: boolean): GameState {
  const isAsked = state.phase === PHASE.CHONGTONG && state.turn === side;
  if (!isAsked) return state;
  if (claim) return { ...state, phase: PHASE.OVER, result: chongtongResult(state, side) };
  const next = chongtongHolders(state).find((holder) => SEATS.indexOf(holder) > SEATS.indexOf(side));
  return next ? { ...state, turn: next } : { ...state, phase: PHASE.PLAY, turn: SIDE.ME };
}

function turnAction(state: GameState, action: GameAction): GameState | null {
  if (action.type === GAME_ACTION.PLAY) return play(state, action);
  if (action.type === GAME_ACTION.CHOOSE) return choose(state, action.side, action.pick);
  if (action.type === GAME_ACTION.PASS) return pass(state, action.side, action.picks ?? []);
  return null;
}

function callAction(state: GameState, action: GameAction): GameState | null {
  if (action.type === GAME_ACTION.GO) return go(state, action.side);
  if (action.type === GAME_ACTION.STOP) return isDeciding(state, action.side) ? stop(state, action.side) : state;
  if (action.type === GAME_ACTION.GUKJIN) return setGukjin(state, action.side, action.asPi);
  if (action.type === GAME_ACTION.CHONGTONG) return callChongtong(state, action.side, action.claim);
  return null;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === GAME_ACTION.DEAL) return deal(action.deck, action.carry);
  return turnAction(state, action) ?? callAction(state, action) ?? INITIAL_STATE;
}
