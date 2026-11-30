import { GAME_ACTION, PHASE, SIDE, TURN_EVENT } from '@views/gostop/config/game';
import { CARRY_STEPS, NO_CARRY, WIN_SCORE } from '@views/gostop/config/score';
import { monthOf, rivalOf } from '@views/gostop/lib/cards';
import { dealTable } from '@views/gostop/lib/deck';
import { bombPassesFor, movesLeft } from '@views/gostop/lib/moves';
import { NO_PPUK, ppukAfter, ppukEventsOf } from '@views/gostop/lib/ppuk';
import { drawResult, scoreOf, threePpukResult, winResult } from '@views/gostop/lib/score';
import { leadOf, nextChoice, PASS_LEAD, resolveTurn } from '@views/gostop/lib/turn';
import type { GameAction, GameState, Lead, Side } from '@views/gostop/model/types/gostop';

const NO_GO = { [SIDE.ME]: 0, [SIDE.COMPUTER]: 0 };
const NO_SHAKES = { [SIDE.ME]: [], [SIDE.COMPUTER]: [] };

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

const deal = (deck: readonly number[], carry: number = NO_CARRY): GameState => ({
  ...INITIAL_STATE,
  phase: PHASE.PLAY,
  table: dealTable(deck),
  carry: CARRY_STEPS.includes(carry) ? carry : NO_CARRY,
});

const scoreNow = (state: GameState, side: Side): number => scoreOf(state.table.captured[side]).total;

const stop = (state: GameState, side: Side): GameState => ({
  ...state,
  phase: PHASE.OVER,
  result: winResult(state, side),
});

function afterTurn(state: GameState, side: Side): GameState {
  const score = scoreNow(state, side);
  const canDecide = score >= WIN_SCORE && score > state.goScore[side];
  if (canDecide) {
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
  return isNewShake ? [...shaken, monthOf(card)] : shaken;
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

interface CardPlay {
  side: Side;
  card: number;
  picks: readonly number[];
}

function play(state: GameState, { side, card, picks }: CardPlay): GameState {
  const isAllowed = isOnTurn(state, side) && state.table.hands[side].includes(card);
  if (!isAllowed) return state;
  return resolvePlay(state, { side, lead: leadOf(state.table, side, card, state.shakes[side]), picks });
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

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === GAME_ACTION.DEAL) return deal(action.deck, action.carry);
  if (action.type === GAME_ACTION.PLAY)
    return play(state, { side: action.side, card: action.card, picks: action.picks ?? [] });
  if (action.type === GAME_ACTION.CHOOSE) return choose(state, action.side, action.pick);
  if (action.type === GAME_ACTION.PASS) return pass(state, action.side, action.picks ?? []);
  if (action.type === GAME_ACTION.GO) return go(state, action.side);
  if (action.type === GAME_ACTION.STOP) return isDeciding(state, action.side) ? stop(state, action.side) : state;
  return INITIAL_STATE;
}
