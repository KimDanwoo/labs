import Image from 'next/image';

import { cn } from '@shared/lib/cn';
import { MOOD, RIVAL_IMAGE } from '@views/gostop/config/rival';
import { rivalImageSrc } from '@views/gostop/lib/rivalView';
import type { Mood } from '@views/gostop/model/types/rival';
import type { RivalId } from '@views/gostop/model/types/story';
import styles from '@views/gostop/styles/rival.module.css';

interface RivalFaceProps {
  rival: RivalId;
  mood?: Mood;
  className?: string;
}

export function RivalFace({ rival, mood = MOOD.IDLE, className }: RivalFaceProps) {
  return (
    <span className={cn(styles.frame, 'shrink-0', className)}>
      <span className={styles.zoom}>
        <Image
          src={rivalImageSrc(rival, mood)}
          alt=""
          fill
          sizes={RIVAL_IMAGE.faceSizes}
          draggable={false}
          className="object-cover select-none"
        />
      </span>
    </span>
  );
}
