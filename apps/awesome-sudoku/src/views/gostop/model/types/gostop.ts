import type { CARD_KIND, RIBBON } from '@views/gostop/config/cards';
import type { CHOICE_SOURCE, GAME_ACTION, PHASE, SIDE, TURN_EVENT, WIN_KIND } from '@views/gostop/config/game';

export type CardKind = (typeof CARD_KIND)[keyof typeof CARD_KIND];
export type Ribbon = (typeof RIBBON)[keyof typeof RIBBON];
export type Side = (typeof SIDE)[keyof typeof SIDE];
export type Phase = (typeof PHASE)[keyof typeof PHASE];
export type TurnEvent = (typeof TURN_EVENT)[keyof typeof TURN_EVENT];
export type ChoiceSource = (typeof CHOICE_SOURCE)[keyof typeof CHOICE_SOURCE];
export type WinKind = (typeof WIN_KIND)[keyof typeof WIN_KIND];
export type Bak = 'piBak' | 'gwangBak' | 'meongTta' | 'goBak';

export interface CardSpec {
  kind: CardKind;
  ribbon?: Ribbon;
  piValue?: number;
  isGodori?: boolean;
  isRainGwang?: boolean;
}

export interface HwatuCard {
  id: number;
  month: number;
  kind: CardKind;
  ribbon: Ribbon | null;
  piValue: number;
  isGodori: boolean;
  isRainGwang: boolean;
}

export interface Table {
  hands: Record<Side, readonly number[]>;
  floor: readonly number[];
  deck: readonly number[];
  captured: Record<Side, readonly number[]>;
}

export interface TurnReport {
  side: Side;
  played: readonly number[];
  shown: readonly number[];
  flipped: number | null;
  taken: readonly number[];
  stolen: readonly number[];
  bonus: readonly number[];
  events: readonly TurnEvent[];
}

export interface FloorChoice {
  source: ChoiceSource;
  card: number;
  options: readonly number[];
}

export interface Lead {
  cards: readonly number[];
  shown: readonly number[];
  event: TurnEvent | null;
}

export interface PendingPlay {
  lead: Lead;
  picks: readonly number[];
  choice: FloorChoice;
}

export interface ScoreBreakdown {
  gwang: number;
  yeol: number;
  tti: number;
  pi: number;
  godori: number;
  dan: number;
  total: number;
}

export interface GameResult {
  winner: Side | null;
  base: number;
  goCount: number;
  baks: readonly Bak[];
  shakes: number;
  points: number;
  carry: number;
  bonus: Record<Side, number>;
  special: WinKind | null;
}

export interface PpukState {
  counts: Record<Side, number>;
  turns: Record<Side, number>;
  bonus: Record<Side, number>;
  stacks: Readonly<Record<number, Side>>;
}

export interface GameState {
  phase: Phase;
  table: Table;
  turn: Side;
  goCount: Record<Side, number>;
  goScore: Record<Side, number>;
  shakes: Record<Side, readonly number[]>;
  passes: Record<Side, number>;
  ppuk: PpukState;
  carry: number;
  lastTurn: TurnReport | null;
  pending: PendingPlay | null;
  result: GameResult | null;
}

export type TurnAction = Extract<GameAction, { type: typeof GAME_ACTION.PLAY | typeof GAME_ACTION.PASS }>;

export type GameAction =
  | { type: typeof GAME_ACTION.DEAL; deck: readonly number[]; carry?: number }
  | { type: typeof GAME_ACTION.PLAY; side: Side; card: number; picks?: readonly number[]; shake?: boolean }
  | { type: typeof GAME_ACTION.CHOOSE; side: Side; pick: number }
  | { type: typeof GAME_ACTION.PASS; side: Side; picks?: readonly number[] }
  | { type: typeof GAME_ACTION.GO; side: Side }
  | { type: typeof GAME_ACTION.STOP; side: Side }
  | { type: typeof GAME_ACTION.GUKJIN; side: Side; asPi: boolean }
  | { type: typeof GAME_ACTION.CHONGTONG; side: Side; claim: boolean }
  | { type: typeof GAME_ACTION.RESET };
