import { useState } from 'react';

import { PillTabList } from '@shared/ui/pill-tab';
import { STAKE_COPY } from '@views/gostop/config/copy';
import { STAKES } from '@views/gostop/config/money';
import { formatMoney } from '@views/gostop/lib/moneyView';
import { shortMoney, stakeNotice } from '@views/gostop/lib/stakeView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { Setting } from '@views/gostop/ui/setting';

export function StakeSwitch() {
  const { wallet, canSetStake, setStake } = useGostopContext();
  const [notice, setNotice] = useState('');
  const isLocked = !canSetStake;

  const handleSelect = (target: number) => {
    if (isLocked) {
      setNotice(STAKE_COPY.locked);
      return;
    }
    if (target === wallet.stake) return;
    setStake(target);
    setNotice(stakeNotice(target));
  };

  return (
    <>
      <PillTabList aria-label={STAKE_COPY.title} className="grid grid-cols-5 gap-0.5">
        {STAKES.map((stake) => (
          <Setting.Tab
            key={stake}
            isSelected={stake === wallet.stake}
            aria-disabled={isLocked}
            aria-label={formatMoney(stake)}
            onClick={() => handleSelect(stake)}
          >
            {shortMoney(stake)}
          </Setting.Tab>
        ))}
      </PillTabList>
      <p role="status" className="sr-only">
        {notice}
      </p>
    </>
  );
}
