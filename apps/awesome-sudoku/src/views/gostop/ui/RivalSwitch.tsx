import { useState } from 'react';
import { LuCheck } from 'react-icons/lu';

import { PillTab, PillTabList } from '@shared/ui/pill-tab';
import { RIVAL_PICK_COPY, STAKE_COPY } from '@views/gostop/config/copy';
import { RIVAL_NAMES } from '@views/gostop/config/story';
import { RIVAL_OPTIONS } from '@views/gostop/config/table';
import { rivalCopy } from '@views/gostop/lib/rivalCopy';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import type { RivalId } from '@views/gostop/model/types/story';
import { RivalFace } from '@views/gostop/ui/RivalFace';

export function RivalSwitch() {
  const { setup, canPickRival, pickRival } = useGostopContext();
  const [notice, setNotice] = useState('');
  const isLocked = !canPickRival;

  const handleSelect = (target: RivalId) => {
    if (isLocked) {
      setNotice(STAKE_COPY.locked);
      return;
    }
    if (target === setup.rival) return;
    pickRival(target);
    setNotice(rivalCopy(target).versus);
  };

  return (
    <>
      <PillTabList aria-label={RIVAL_PICK_COPY.title} className="grid grid-cols-6 gap-0.5">
        {RIVAL_OPTIONS.map((rival) => (
          <PillTab
            key={rival}
            isSelected={rival === setup.rival}
            aria-disabled={isLocked}
            aria-label={RIVAL_NAMES[rival]}
            onClick={() => handleSelect(rival)}
            className="relative h-11 justify-center px-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:active:scale-100 lg:h-8 [&_svg]:absolute [&_svg]:z-10 [&_svg]:top-0.5 [&_svg]:right-0.5 [&_svg]:hidden [&_svg]:size-2.5 aria-selected:[&_svg]:block aria-selected:[&_svg]:animate-pop-in"
          >
            <LuCheck aria-hidden="true" strokeWidth={4} />
            <RivalFace rival={rival} className="size-[26px]" />
          </PillTab>
        ))}
      </PillTabList>
      <p role="status" className="sr-only">
        {notice}
      </p>
    </>
  );
}
