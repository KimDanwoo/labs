import { CARDS_PER_MONTH } from '@views/gostop/config/cards';
import { PPUK_COPY, RESULT_COPY } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import type { RivalCopy } from '@views/gostop/model/types/copy';
import type { PpukState, Side } from '@views/gostop/model/types/gostop';

const STACK_SIZE = CARDS_PER_MONTH - 1;

export function stackOwnerOf(stacks: PpukState['stacks'], month: number, count: number): Side | null {
  const isStack = count === STACK_SIZE;
  if (!isStack) return null;
  return stacks[month] ?? null;
}

export const stackOwnerLabel = (side: Side, rival: RivalCopy): string =>
  `${side === SIDE.ME ? RESULT_COPY.meSubject : rival.subject} ${PPUK_COPY.stackOwner}`;
