export const CIRCUIT_STATE = {
  pending: 'pending',
  starting: 'starting',
  counting: 'counting',
  running: 'running',
  ending: 'ending',
} as const;
export type CircuitState = (typeof CIRCUIT_STATE)[keyof typeof CIRCUIT_STATE];

export const RACE_ACTION = {
  start: 'start',
  counted: 'counted',
  go: 'go',
  restart: 'restart',
  finish: 'finish',
  abort: 'abort',
  returned: 'returned',
} as const;
export type RaceAction = (typeof RACE_ACTION)[keyof typeof RACE_ACTION];

const TRANSITIONS: Record<CircuitState, Partial<Record<RaceAction, CircuitState>>> = {
  [CIRCUIT_STATE.pending]: { [RACE_ACTION.start]: CIRCUIT_STATE.starting },
  [CIRCUIT_STATE.starting]: { [RACE_ACTION.counted]: CIRCUIT_STATE.counting },
  [CIRCUIT_STATE.counting]: { [RACE_ACTION.go]: CIRCUIT_STATE.running, [RACE_ACTION.abort]: CIRCUIT_STATE.ending },
  [CIRCUIT_STATE.running]: {
    [RACE_ACTION.restart]: CIRCUIT_STATE.counting,
    [RACE_ACTION.finish]: CIRCUIT_STATE.ending,
    [RACE_ACTION.abort]: CIRCUIT_STATE.ending,
  },
  [CIRCUIT_STATE.ending]: { [RACE_ACTION.returned]: CIRCUIT_STATE.pending },
};

const RACE_ON: readonly CircuitState[] = [CIRCUIT_STATE.starting, CIRCUIT_STATE.counting, CIRCUIT_STATE.running];
const RACE_LIVE: readonly CircuitState[] = [CIRCUIT_STATE.counting, CIRCUIT_STATE.running];

export function nextState(state: CircuitState, action: RaceAction): CircuitState | null {
  return TRANSITIONS[state][action] ?? null;
}

export function isRaceOn(state: CircuitState): boolean {
  return RACE_ON.includes(state);
}

export function isRaceLive(state: CircuitState): boolean {
  return RACE_LIVE.includes(state);
}

const FINISH_LABEL = '결승선으로';

export function progressLabel(reached: number, checkpointCount: number): string {
  return reached >= checkpointCount ? FINISH_LABEL : `${reached}/${checkpointCount}`;
}
