import { CUT_IN_COPY } from '@views/gostop/config/copy';
import { CHOICE_SOURCE, DOUBLING_EVENTS, GAME_ACTION, PHASE, SIDE, TURN_EVENT } from '@views/gostop/config/game';
import {
  CHONGTONG_STEP_MS,
  CUT_IN_POWER,
  EVENT_POWER,
  REDUCED_STEP_MS,
  STEP_KIND,
  STEP_MS,
  TURN_MIN_MS,
} from '@views/gostop/config/playback';
import { isBonus, rivalOf, without } from '@views/gostop/lib/cards';
import { cutInPower } from '@views/gostop/lib/cutIn';
import { laidTable } from '@views/gostop/lib/deck';
import { eventPowerOf, shownEventsOf } from '@views/gostop/lib/eventView';
import { choiceStage, playedTable, revealedTable } from '@views/gostop/lib/stage';
import type {
  GameAction,
  GameResult,
  GameState,
  Lead,
  PendingPlay,
  Side,
  Table,
  TurnEvent,
  TurnReport,
} from '@views/gostop/model/types/gostop';
import type { CutIn, PlaybackStep, ShownLead, SoundName, StepKind } from '@views/gostop/model/types/playback';

type StepExtra = Partial<Omit<PlaybackStep, 'kind' | 'table'>>;

const step = (kind: StepKind, table: Table, extra: StepExtra = {}): PlaybackStep => ({
  kind,
  side: null,
  table,
  held: null,
  revealed: null,
  gathering: [],
  sound: null,
  cutIn: null,
  durationMs: STEP_MS[kind],
  ...extra,
});

const toneOf = (side: Side): CutIn['tone'] => (side === SIDE.ME ? 'mine' : 'rival');

const isDoubling = (event: TurnEvent): boolean => DOUBLING_EVENTS.has(event);

const hasOwnStep = (event: TurnEvent): boolean => isDoubling(event) || event === TURN_EVENT.BONUS;

function eventCutIn(report: TurnReport): CutIn | null {
  const events = shownEventsOf(report.events.filter((event) => !hasOwnStep(event)));
  if (events.length === 0) return null;
  return {
    label: events.map((event) => CUT_IN_COPY.events[event]).join(' '),
    tone: toneOf(report.side),
    power: eventPowerOf(events),
  };
}

const LEAD_POWER: Record<string, number> = {
  [TURN_EVENT.SHAKE]: CUT_IN_POWER.stop,
  [TURN_EVENT.BOMB]: CUT_IN_POWER.max,
};

const LEAD_SOUND: Record<string, SoundName> = {
  [TURN_EVENT.SHAKE]: 'shake',
  [TURN_EVENT.BOMB]: 'bomb',
};

const reportLead = (report: TurnReport): Lead => ({
  cards: report.played,
  shown: report.shown,
  event: report.events.find(isDoubling) ?? null,
});

const shownOf = (side: Side, lead: Lead): ShownLead | undefined =>
  lead.event === TURN_EVENT.SHAKE ? { side, cards: lead.shown } : undefined;

function leadExtra(side: Side, lead: Lead): StepExtra {
  const { event } = lead;
  if (event === null) return { side, sound: 'place' };
  return {
    side,
    sound: LEAD_SOUND[event] ?? 'cutIn',
    cutIn: { label: CUT_IN_COPY.events[event], tone: toneOf(side), power: LEAD_POWER[event] ?? CUT_IN_POWER.min },
    shown: shownOf(side, lead),
  };
}

const RESULT_SOUND: Record<string, SoundName> = {
  [SIDE.ME]: 'win',
  [SIDE.COMPUTER]: 'lose',
};

const resultSound = (result: GameResult | null): SoundName => RESULT_SOUND[result?.winner ?? ''] ?? 'draw';

const playSteps = (prev: Table, side: Side, lead: Lead): PlaybackStep[] =>
  lead.cards.length > 0 ? [step(STEP_KIND.PLAY, playedTable(prev, side, lead.cards), leadExtra(side, lead))] : [];

const revealStep = (table: Table, side: Side, flipped: number): PlaybackStep =>
  step(STEP_KIND.REVEAL, revealedTable(table, side), { side, revealed: flipped, sound: 'flip' });

const lastTableOf = (steps: readonly PlaybackStep[], fallback: Table): Table => steps.at(-1)?.table ?? fallback;

const withCaptured = (table: Table, side: Side, ids: readonly number[]): Table => ({
  ...table,
  captured: { ...table.captured, [side]: [...table.captured[side], ...ids] },
});

const bonusCutIn = (side: Side): CutIn => ({
  label: CUT_IN_COPY.events[TURN_EVENT.BONUS],
  tone: toneOf(side),
  power: EVENT_POWER[TURN_EVENT.BONUS] ?? CUT_IN_POWER.min,
});

const bonusTakeStep = (table: Table, side: Side): PlaybackStep =>
  step(STEP_KIND.BONUS, table, { side, cutIn: bonusCutIn(side), sound: 'bonus' });

function bonusFlipSteps(table: Table, side: Side): PlaybackStep[] {
  const [top, ...rest] = table.deck;
  const isBonusOnTop = top !== undefined && isBonus(top);
  if (!isBonusOnTop) return [];
  const flip = step(STEP_KIND.BONUS_FLIP, { ...table, deck: rest }, { side, revealed: top, sound: 'flip' });
  const take = bonusTakeStep(withCaptured(flip.table, side, [top]), side);
  return [flip, take, ...bonusFlipSteps(take.table, side)];
}

function flipSteps(table: Table, report: TurnReport): PlaybackStep[] {
  const { flipped, side } = report;
  const bonus = bonusFlipSteps(table, side);
  if (flipped === null) return bonus;
  const reveal = revealStep(lastTableOf(bonus, table), side, flipped);
  return [
    ...bonus,
    reveal,
    step(STEP_KIND.LAND, { ...reveal.table, floor: [...reveal.table.floor, flipped] }, { side, sound: 'place' }),
  ];
}

const stealStep = (table: Table, side: Side): PlaybackStep => step(STEP_KIND.STEAL, table, { side, sound: 'steal' });

function captureSteps(table: Table, report: TurnReport, next: Table): PlaybackStep[] {
  const { side, taken, stolen } = report;
  const hasStolen = stolen.length > 0;
  if (taken.length === 0) return hasStolen ? [stealStep(next, side)] : [];
  const captured = {
    ...table,
    floor: without(table.floor, taken),
    captured: { ...table.captured, [side]: [...table.captured[side], ...taken] },
  };
  const cutIn = eventCutIn(report);
  const gather = step(STEP_KIND.GATHER, table, { side, gathering: taken, cutIn, sound: cutIn ? 'cutIn' : 'match' });
  const capture = step(STEP_KIND.CAPTURE, captured, { side, sound: 'capture' });
  return hasStolen ? [gather, capture, stealStep(next, side)] : [gather, capture];
}

const OWN_CUT_IN_KINDS: ReadonlySet<StepKind> = new Set([STEP_KIND.PLAY, STEP_KIND.BONUS]);

function withPlainCutIn(steps: PlaybackStep[], report: TurnReport): PlaybackStep[] {
  const cutIn = eventCutIn(report);
  const hasCutInStep = steps.some((item) => item.cutIn !== null && !OWN_CUT_IN_KINDS.has(item.kind));
  const shouldAttach = cutIn !== null && !hasCutInStep;
  if (!shouldAttach) return steps;
  return steps.map((item, index) => (index === steps.length - 1 ? { ...item, cutIn, sound: 'cutIn' } : item));
}

function padToMinimum(steps: readonly PlaybackStep[], minimumMs: number): PlaybackStep[] {
  const total = steps.reduce((sum, item) => sum + item.durationMs, 0);
  const missing = minimumMs - total;
  if (missing <= 0) return [...steps];
  return steps.map((item, index) =>
    index === steps.length - 1 ? { ...item, durationMs: item.durationMs + missing } : item,
  );
}

const isHandBonus = (report: TurnReport): boolean => report.played.some(isBonus);

const stolenTable = (table: Table, side: Side, stolen: readonly number[]): Table => {
  const rival = rivalOf(side);
  return withCaptured(
    { ...table, captured: { ...table.captured, [rival]: without(table.captured[rival], stolen) } },
    side,
    stolen,
  );
};

function handBonusSteps(prev: Table, report: TurnReport, next: Table): PlaybackStep[] {
  const { side, bonus, stolen } = report;
  const played = { ...prev, hands: { ...prev.hands, [side]: without(prev.hands[side], bonus) } };
  const take = bonusTakeStep(withCaptured(played, side, bonus), side);
  const steals = stolen.length > 0 ? [stealStep(stolenTable(take.table, side, stolen), side)] : [];
  const draws = prev.deck.length > 0 ? [step(STEP_KIND.DRAW, next, { side, sound: 'place' })] : [];
  return [take, ...steals, ...draws];
}

function playedTurnSteps(prev: Table, report: TurnReport, next: Table): PlaybackStep[] {
  const plays = playSteps(prev, report.side, reportLead(report));
  const flips = flipSteps(lastTableOf(plays, prev), report);
  const captures = captureSteps(lastTableOf([...plays, ...flips], prev), report, next);
  return withPlainCutIn([...plays, ...flips, ...captures], report);
}

export function turnSteps(prev: Table, report: TurnReport, next: Table, shownCount = 0): PlaybackStep[] {
  const steps = isHandBonus(report) ? handBonusSteps(prev, report, next) : playedTurnSteps(prev, report, next);
  const settled = steps.map((item, index) => (index === steps.length - 1 ? { ...item, table: next } : item));
  const shownMs = settled.slice(0, shownCount).reduce((sum, item) => sum + item.durationMs, 0);
  return padToMinimum(settled.slice(shownCount), TURN_MIN_MS - shownMs);
}

function choiceLeadSteps(table: Table, side: Side, pending: PendingPlay): PlaybackStep[] {
  const stage = choiceStage(table, side, pending);
  const ask = step(STEP_KIND.ASK, stage.table, { side, held: stage.held, revealed: stage.revealed, sound: 'choose' });
  if (stage.held !== null) {
    return [step(STEP_KIND.LIFT, stage.table, { side, held: stage.held, sound: 'place' }), ask];
  }
  const plays = playSteps(table, side, pending.lead);
  const bonus = bonusFlipSteps(lastTableOf(plays, table), side);
  const reveal = revealStep(lastTableOf([...plays, ...bonus], table), side, pending.choice.card);
  return [...plays, ...bonus, reveal, ask];
}

function shownTurnSteps(prev: GameState): number {
  const { pending } = prev;
  const isFlipChoice = pending?.choice.source === CHOICE_SOURCE.FLIPPED;
  if (!isFlipChoice) return 0;
  return choiceLeadSteps(prev.table, prev.turn, pending).length - 1;
}

const resultStep = (next: GameState): PlaybackStep =>
  step(STEP_KIND.RESULT, next.table, { sound: resultSound(next.result) });

function callStep(prev: GameState, next: GameState, action: GameAction): PlaybackStep[] {
  const isGo = action.type === GAME_ACTION.GO;
  const side = prev.turn;
  const label = isGo ? `${next.goCount[side]}${CUT_IN_COPY.go}` : CUT_IN_COPY.stop;
  const call = step(STEP_KIND.CALL, next.table, {
    side,
    cutIn: { label, tone: toneOf(side), power: isGo ? cutInPower(next.goCount[side]) : CUT_IN_POWER.stop },
    sound: isGo ? 'go' : 'stop',
  });
  return isGo ? [call] : [call, resultStep(next)];
}

function turnTransition(prev: GameState, next: GameState): PlaybackStep[] {
  if (next.pending) return choiceLeadSteps(next.table, next.turn, next.pending);
  const report = next.lastTurn;
  if (!report) return [];
  const steps = turnSteps(prev.table, report, next.table, shownTurnSteps(prev));
  return next.phase === PHASE.OVER ? [...steps, resultStep(next)] : steps;
}

function chongtongSteps(prev: GameState, next: GameState): PlaybackStep[] {
  if (next.phase !== PHASE.OVER) return [];
  const cutIn: CutIn = { label: CUT_IN_COPY.chongtong, tone: toneOf(prev.turn), power: CUT_IN_POWER.max };
  return [{ ...resultStep(next), side: prev.turn, cutIn, durationMs: CHONGTONG_STEP_MS }];
}

const TURN_ACTIONS: ReadonlySet<string> = new Set([GAME_ACTION.PLAY, GAME_ACTION.CHOOSE, GAME_ACTION.PASS]);

const QUIET_ACTIONS: ReadonlySet<string> = new Set([GAME_ACTION.RESET, GAME_ACTION.GUKJIN]);

function dealSteps(deck: readonly number[], next: GameState): PlaybackStep[] {
  const laid = laidTable(deck);
  const hasFloorBonus = laid.floor.some(isBonus);
  if (!hasFloorBonus) return [step(STEP_KIND.DEAL, next.table, { sound: 'deal' })];
  return [step(STEP_KIND.DEAL, laid, { sound: 'deal' }), bonusTakeStep(next.table, SIDE.ME)];
}

export function transitionSteps(prev: GameState, next: GameState, action: GameAction): PlaybackStep[] {
  if (action.type === GAME_ACTION.DEAL) return dealSteps(action.deck, next);
  if (TURN_ACTIONS.has(action.type)) return turnTransition(prev, next);
  if (QUIET_ACTIONS.has(action.type)) return [];
  if (action.type === GAME_ACTION.CHONGTONG) return chongtongSteps(prev, next);
  return callStep(prev, next, action);
}

function mergedCutIn(steps: readonly PlaybackStep[]): CutIn | null {
  const cutIns = steps.flatMap((item) => (item.cutIn ? [item.cutIn] : []));
  const [first] = cutIns;
  if (!first) return null;
  return {
    label: cutIns.map((cutIn) => cutIn.label).join(' '),
    tone: first.tone,
    power: Math.max(...cutIns.map((cutIn) => cutIn.power)),
  };
}

function mergedSound(steps: readonly PlaybackStep[]): SoundName | null {
  const result = steps.find((item) => item.kind === STEP_KIND.RESULT);
  const ask = steps.find((item) => item.kind === STEP_KIND.ASK);
  const cutIn = steps.find((item) => item.cutIn !== null);
  return result?.sound ?? ask?.sound ?? cutIn?.sound ?? steps.at(-1)?.sound ?? null;
}

export function collapseSteps(steps: readonly PlaybackStep[]): PlaybackStep[] {
  const last = steps.at(-1);
  if (!last) return [];
  return [
    {
      ...last,
      gathering: [],
      cutIn: mergedCutIn(steps),
      shown: steps.find((item) => item.shown)?.shown,
      sound: mergedSound(steps),
      durationMs: REDUCED_STEP_MS,
    },
  ];
}

export const totalDuration = (steps: readonly PlaybackStep[]): number =>
  steps.reduce((sum, item) => sum + item.durationMs, 0);
