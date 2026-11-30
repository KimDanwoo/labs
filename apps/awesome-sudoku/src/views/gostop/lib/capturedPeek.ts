import { SIDE } from '@views/gostop/config/game';
import { PEEK_CROWD_LIMIT } from '@views/gostop/config/table';
import type { Side } from '@views/gostop/model/types/gostop';

export const isPeekCompact = (side: Side, riskCount: number, hasGukjin: boolean): boolean => {
  const isRival = side === SIDE.COMPUTER;
  const isCrowded = hasGukjin || riskCount >= PEEK_CROWD_LIMIT;
  return isRival || isCrowded;
};

export const hasCaptured = (captured: readonly number[]): boolean => captured.length > 0;
