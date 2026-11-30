import type { FLIGHT_ORIGIN, MOTION, PLAYBACK_ACTION, SPEED, STEP_KIND } from '@views/gostop/config/playback';
import type { GameAction, GameState, Side, Table } from '@views/gostop/model/types/gostop';
import type { RivalId } from '@views/gostop/model/types/story';

export type StepKind = (typeof STEP_KIND)[keyof typeof STEP_KIND];
export type Speed = (typeof SPEED)[keyof typeof SPEED];
export type Motion = (typeof MOTION)[keyof typeof MOTION];
export type FlightOrigin = (typeof FLIGHT_ORIGIN)[keyof typeof FLIGHT_ORIGIN];

export type SoundName =
  | 'deal'
  | 'place'
  | 'flip'
  | 'match'
  | 'capture'
  | 'steal'
  | 'bonus'
  | 'cutIn'
  | 'shake'
  | 'bomb'
  | 'go'
  | 'stop'
  | 'win'
  | 'lose'
  | 'draw'
  | 'choose'
  | 'coins';

export type CutInTone = 'mine' | 'rival';

export interface CutIn {
  label: string;
  tone: CutInTone;
  power: number;
}

export interface ShownLead {
  side: Side;
  cards: readonly number[];
}

export interface PlaybackStep {
  kind: StepKind;
  side: Side | null;
  table: Table;
  held: number | null;
  revealed: number | null;
  gathering: readonly number[];
  sound: SoundName | null;
  cutIn: CutIn | null;
  shown?: ShownLead;
  durationMs: number;
}

export interface PlaybackState {
  game: GameState;
  steps: readonly PlaybackStep[];
  cursor: number;
  gameId: string | null;
  announcement: string;
}

export type PlaybackAction =
  | {
      type: typeof PLAYBACK_ACTION.APPLY;
      action: GameAction;
      motion: Motion;
      rival: RivalId;
      gameId?: string;
      intro?: string;
    }
  | { type: typeof PLAYBACK_ACTION.ADVANCE; steps: readonly PlaybackStep[] };
