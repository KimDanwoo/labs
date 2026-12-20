import { LuCoins } from 'react-icons/lu';

import { GOSTOP_COPY } from '@views/gostop/config/copy';
import { BONUS_CUE_MS } from '@views/gostop/config/playback';
import { bonusCueKeyOf } from '@views/gostop/lib/view';
import { useFlash } from '@views/gostop/model/hooks/useFlash';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/pass.module.css';
import { HandCueChip } from '@views/gostop/ui/HandCueChip';

export function HandBonusCue() {
  const { isMyTurn, myHand } = useGostopContext();
  const cueKey = bonusCueKeyOf(isMyTurn, myHand);
  const flash = useFlash(cueKey, BONUS_CUE_MS);
  const isHidden = cueKey === null || flash === null;
  if (isHidden) return null;

  return (
    <HandCueChip key={flash.id} className={styles.cueFlash}>
      <LuCoins aria-hidden="true" />
      <span aria-hidden="true">{GOSTOP_COPY.bonusCue}</span>
    </HandCueChip>
  );
}
