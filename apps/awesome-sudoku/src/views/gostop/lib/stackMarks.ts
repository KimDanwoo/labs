import { PEEK_CHIP } from '@views/gostop/config/cardStyle';
import { FLOOR_STACK_MAX } from '@views/gostop/config/floor';
import { choiceRoleOf } from '@views/gostop/lib/choice';
import { cardMarkOf } from '@views/gostop/lib/view';
import type { FloorChoice } from '@views/gostop/model/types/gostop';
import type { PeekChip } from '@views/gostop/model/types/view';

export function isBuriedAt(index: number, count: number): boolean {
  const isUnderTop = index < count - 1;
  const isResting = count <= FLOOR_STACK_MAX;
  return isUnderTop && isResting;
}

export function stackMarkIds(
  ids: readonly number[],
  gathering: ReadonlySet<number>,
  choice: FloorChoice | null,
): readonly number[] {
  const isLifted = (id: number) => gathering.has(id) || choiceRoleOf(choice, id) === 'candidate';
  const isCapturing = ids.length > FLOOR_STACK_MAX;
  const isMoving = isCapturing || ids.some(isLifted);
  if (isMoving) return [];
  return ids.slice(0, -1);
}

export const peekChipOf = (id: number): PeekChip | null => PEEK_CHIP[cardMarkOf(id)];
