import { LuHourglass } from 'react-icons/lu';

import { SIDE } from '@views/gostop/config/game';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { HandCueChip } from '@views/gostop/ui/HandCueChip';

export function HandTurnCue() {
  const { activeSide, rivalCopy } = useGostopContext();
  if (activeSide !== SIDE.COMPUTER) return null;

  return (
    <HandCueChip>
      <LuHourglass aria-hidden="true" />
      {rivalCopy.turn}
    </HandCueChip>
  );
}
