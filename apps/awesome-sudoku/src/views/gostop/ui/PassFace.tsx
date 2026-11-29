import { LuBomb } from 'react-icons/lu';

import { cn } from '@shared/lib/cn';
import { PASS_FACE } from '@views/gostop/config/cardStyle';
import { HAND_COPY } from '@views/gostop/config/copy';
import styles from '@views/gostop/styles/pass.module.css';

export function PassFace() {
  return (
    <span aria-hidden="true" className={cn(PASS_FACE, styles.face)}>
      <span className="grid aspect-square w-[64%] place-items-center rounded-full bg-lemon text-ink shadow-[0_2px_6px_rgb(0_0_0/0.5)] ring-2 ring-hwatu-red [&_svg]:size-[62%]">
        <LuBomb className={styles.fuse} />
      </span>
      <span className="text-[12px] leading-none font-black tracking-[-0.04em] text-white">{HAND_COPY.passMark}</span>
    </span>
  );
}
