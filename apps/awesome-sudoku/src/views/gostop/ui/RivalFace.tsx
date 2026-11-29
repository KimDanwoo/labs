import Image from 'next/image';

import { cn } from '@shared/lib/cn';
import { MOOD, RIVAL_IMAGE } from '@views/gostop/config/rival';
import { rivalImageSrc } from '@views/gostop/lib/rivalView';
import type { RivalId } from '@views/gostop/model/types/story';
import styles from '@views/gostop/styles/rival.module.css';

interface RivalFaceProps {
  rival: RivalId;
  className?: string;
}

export function RivalFace({ rival, className }: RivalFaceProps) {
  return (
    <span className={cn(styles.frame, 'shrink-0', className)}>
      <span className={styles.zoom}>
        <Image
          src={rivalImageSrc(rival, MOOD.IDLE)}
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
