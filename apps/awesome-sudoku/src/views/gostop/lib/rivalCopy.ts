import { LEVEL } from '@views/gostop/config/ai';
import { LEVEL_HINT, RESULT_POINTS_LABEL, RIVAL_COPY, STATUS_TEXT } from '@views/gostop/config/copy';
import { JOSA } from '@views/gostop/config/josa';
import { RIVAL_NAMES } from '@views/gostop/config/story';
import { withJosa } from '@views/gostop/lib/josa';
import type { Level } from '@views/gostop/model/types/ai';
import type { RivalCopy } from '@views/gostop/model/types/copy';
import type { RivalId } from '@views/gostop/model/types/story';
import type { GameStatus, Outcome } from '@views/gostop/model/types/view';

export function rivalCopyOf(name: string): RivalCopy {
  const subject = withJosa(name, JOSA.SUBJECT);
  const purse = `${name} ${RIVAL_COPY.purse}`;
  const turn = `${name} ${RIVAL_COPY.turn}`;
  const allInLine = `${withJosa(purse, JOSA.OBJECT)} ${RIVAL_COPY.allInLine}`;
  return {
    name,
    subject,
    turn,
    turnLine: `${withJosa(turn, JOSA.COPULA)}.`,
    purse,
    capturedLabel: `${subject} ${RIVAL_COPY.captured}`,
    finalPoints: `${name} ${RIVAL_COPY.finalPoints}`,
    passes: `${name} ${RIVAL_COPY.passes}`,
    cappedGain: `${subject} ${RIVAL_COPY.cappedGain}`,
    stopCapped: `${subject} ${RIVAL_COPY.stopCapped}`,
    allInLine: `${allInLine}.`,
    refillNote: `${withJosa(name, JOSA.TOPIC)} ${RIVAL_COPY.refill}`,
    normalHint: `${name}${RIVAL_COPY.possessive} ${RIVAL_COPY.normalHint}`,
    clearTitle: `${withJosa(name, JOSA.OBJECT)} ${RIVAL_COPY.clear}`,
    rematch: `${withJosa(name, JOSA.WITH)} ${RIVAL_COPY.rematch}`,
    versus: `${withJosa(name, JOSA.WITH)} ${RIVAL_COPY.versus}`,
  };
}

export const rivalCopy = (rival: RivalId): RivalCopy => rivalCopyOf(RIVAL_NAMES[rival]);

export const statusTextOf = (status: GameStatus, copy: RivalCopy): string =>
  status === 'rivalTurn' ? copy.turn : STATUS_TEXT[status];

export const pointsLabelOf = (outcome: Outcome, copy: RivalCopy): string =>
  outcome === 'lose' ? copy.finalPoints : RESULT_POINTS_LABEL[outcome];

export const levelHintOf = (level: Level, copy: RivalCopy): string =>
  level === LEVEL.NORMAL ? copy.normalHint : LEVEL_HINT[level];
