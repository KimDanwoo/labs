import { LuLock } from 'react-icons/lu';

import { stakeNote } from '@views/gostop/lib/stakeView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { Setting } from '@views/gostop/ui/setting';

export function StakeNote() {
  const { wallet, canSetStake } = useGostopContext();

  return (
    <Setting.Note>
      {canSetStake ? null : <LuLock aria-hidden="true" />}
      {stakeNote(wallet, canSetStake)}
    </Setting.Note>
  );
}
