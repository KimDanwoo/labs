import Image from 'next/image';
import { useRef } from 'react';

import { cn } from '@shared/lib/cn';
import { MOODS, RIVAL_IMAGE } from '@views/gostop/config/rival';
import { RIVAL_NAMES } from '@views/gostop/config/story';
import { rivalAlt, rivalImageSrc } from '@views/gostop/lib/rivalView';
import { useMoodHop } from '@views/gostop/model/hooks/useMoodHop';
import { useSceneContext } from '@views/gostop/model/hooks/useSceneContext';
import type { ScenePortrait as Portrait } from '@views/gostop/model/types/scene';
import rivalStyles from '@views/gostop/styles/rival.module.css';
import styles from '@views/gostop/styles/scene.module.css';

interface ScenePortraitProps {
  portrait: Portrait;
}

export function ScenePortrait({ portrait }: ScenePortraitProps) {
  const { isReducedMotion } = useSceneContext();
  const frameRef = useRef<HTMLSpanElement>(null);
  useMoodHop(frameRef, portrait.mood, isReducedMotion);

  return (
    <span key={portrait.rival} className={styles.portrait}>
      <span aria-hidden="true" className={styles.spot} />
      <span ref={frameRef} className={cn(rivalStyles.frame, 'size-full shadow-[0_0_0_4px_rgb(var(--rgb-lemon))]')}>
        <span className={rivalStyles.zoom}>
          {MOODS.map((mood) => (
            <Image
              key={mood}
              src={rivalImageSrc(portrait.rival, mood)}
              alt={mood === portrait.mood ? rivalAlt(RIVAL_NAMES[portrait.rival], mood) : ''}
              fill
              sizes={RIVAL_IMAGE.portraitSizes}
              loading="eager"
              draggable={false}
              data-active={mood === portrait.mood}
              className={cn(rivalStyles.face, 'object-cover select-none')}
            />
          ))}
        </span>
      </span>
    </span>
  );
}
