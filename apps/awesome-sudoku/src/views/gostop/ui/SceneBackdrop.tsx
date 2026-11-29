import Image from 'next/image';

import { BACKDROP_ART, SCENE_ART_IMAGE } from '@views/gostop/config/scene';
import { sceneArtSrc } from '@views/gostop/lib/scene';
import type { SceneArt } from '@views/gostop/model/types/scene';
import styles from '@views/gostop/styles/scene.module.css';

interface SceneBackdropProps {
  art: SceneArt | null;
}

export function SceneBackdrop({ art }: SceneBackdropProps) {
  return (
    <span aria-hidden="true" className={styles.backdrop}>
      <Image
        src={sceneArtSrc(art ?? BACKDROP_ART)}
        alt=""
        fill
        sizes={SCENE_ART_IMAGE.backdropSizes}
        draggable={false}
        className="object-cover select-none"
      />
    </span>
  );
}
