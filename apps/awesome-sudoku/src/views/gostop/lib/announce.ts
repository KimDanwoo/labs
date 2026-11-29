import { ANNOUNCE_COPY, EVENT_LABEL, GOSTOP_COPY, OUTCOME_TITLE } from '@views/gostop/config/copy';
import { GAME_ACTION, PHASE, SIDE, TURN_EVENT } from '@views/gostop/config/game';
import { bombPassesFor } from '@views/gostop/lib/moves';
import { cardLabel, outcomeOf } from '@views/gostop/lib/view';
import type { RivalCopy } from '@views/gostop/model/types/copy';
import type { GameAction, GameResult, GameState, Side, TurnReport } from '@views/gostop/model/types/gostop';

const whoOf = (side: Side, rival: RivalCopy): string => (side === SIDE.ME ? GOSTOP_COPY.turnMe : rival.subject);

function resultLine(result: GameResult | null): string {
  const title = OUTCOME_TITLE[outcomeOf(result)];
  if (!result?.winner) return title;
  return `${title} ${result.points}${GOSTOP_COPY.points}`;
}

function followUp(next: GameState, rival: RivalCopy): string {
  if (next.phase === PHASE.OVER) return resultLine(next.result);
  const isMine = next.turn === SIDE.ME;
  if (next.phase === PHASE.DECIDE) return isMine ? ANNOUNCE_COPY.deciding : '';
  return isMine ? ANNOUNCE_COPY.myTurn : rival.turnLine;
}

function stolenLine(report: TurnReport): string {
  const count = report.stolen.length;
  if (count === 0) return '';
  const label = report.side === SIDE.ME ? ANNOUNCE_COPY.stolenByMe : ANNOUNCE_COPY.stolenByRival;
  return `${label} ${count}${GOSTOP_COPY.cardUnit}.`;
}

function playedLine(report: TurnReport, rival: RivalCopy): string {
  const who = whoOf(report.side, rival);
  if (report.played.length === 0) return `${who} ${ANNOUNCE_COPY.passed}`;
  return `${who} ${report.played.map(cardLabel).join(', ')} ${ANNOUNCE_COPY.played}`;
}

function shownLine(report: TurnReport): string {
  const isShake = report.events.includes(TURN_EVENT.SHAKE);
  return isShake ? `${report.shown.map(cardLabel).join(', ')} ${ANNOUNCE_COPY.shown}` : '';
}

function bombLine(report: TurnReport): string {
  const isBomb = report.events.includes(TURN_EVENT.BOMB);
  return isBomb
    ? `${ANNOUNCE_COPY.passName} ${bombPassesFor(report.played.length)}${GOSTOP_COPY.cardUnit} ${ANNOUNCE_COPY.passGained}`
    : '';
}

function turnLine(report: TurnReport, rival: RivalCopy): string {
  const parts = [
    playedLine(report, rival),
    shownLine(report),
    report.flipped === null ? '' : `${cardLabel(report.flipped)} ${ANNOUNCE_COPY.flipped}`,
    report.taken.length > 0 ? `${report.taken.length}${ANNOUNCE_COPY.taken}` : ANNOUNCE_COPY.placed,
    report.events.map((event) => `${EVENT_LABEL[event]}!`).join(' '),
    stolenLine(report),
    bombLine(report),
  ];
  return parts.filter(Boolean).join(' ');
}

const TURN_ACTIONS: ReadonlySet<string> = new Set([GAME_ACTION.PLAY, GAME_ACTION.CHOOSE, GAME_ACTION.PASS]);

const joinLines = (...lines: string[]): string => lines.filter(Boolean).join(' ');

export function announce(prev: GameState, next: GameState, action: GameAction, rival: RivalCopy): string {
  if (action.type === GAME_ACTION.RESET) return '';
  if (action.type === GAME_ACTION.DEAL) return joinLines(ANNOUNCE_COPY.dealt, followUp(next, rival));
  if (next.phase === PHASE.CHOOSE) return ANNOUNCE_COPY.choosing;
  if (TURN_ACTIONS.has(action.type)) {
    return next.lastTurn ? joinLines(turnLine(next.lastTurn, rival), followUp(next, rival)) : '';
  }
  const who = whoOf(prev.turn, rival);
  if (action.type === GAME_ACTION.GO) {
    return joinLines(
      `${who} ${next.goCount[prev.turn]}${GOSTOP_COPY.goUnit} ${ANNOUNCE_COPY.go}`,
      followUp(next, rival),
    );
  }
  return joinLines(`${who} ${ANNOUNCE_COPY.stop}`, followUp(next, rival));
}
