import { HAND_STATE_HINT, SHAKE_ASK_COPY } from '@views/gostop/config/copy';
import type { HandCardState } from '@views/gostop/model/types/view';

interface HandCardHintProps {
  state: HandCardState;
  isShakable: boolean;
}

export function HandCardHint({ state, isShakable }: HandCardHintProps) {
  const hints = [HAND_STATE_HINT[state], isShakable ? SHAKE_ASK_COPY.hint : undefined].filter(Boolean);
  if (hints.length === 0) return null;

  return <span className="sr-only">{hints.join(', ')}</span>;
}
