import Image from 'next/image';

import { cn } from '@shared/lib/cn';
import { SCENE_ART_ALT, SCENE_ART_IMAGE } from '@views/gostop/config/scene';
import { sceneArtSrc } from '@views/gostop/lib/scene';
import { useSceneContext } from '@views/gostop/model/hooks/useSceneContext';
import styles from '@views/gostop/styles/scene.module.css';

export function SceneArtFrame() {
  const { view } = useSceneContext();

  return (
    <span className={styles.frame}>
      {view.arts.map((art) => (
        <Image
          key={art}
          src={sceneArtSrc(art)}
          alt={art === view.art ? SCENE_ART_ALT[art] : ''}
          fill
          sizes={SCENE_ART_IMAGE.sizes}
          loading="eager"
          draggable={false}
          data-active={art === view.art}
          className={cn(styles.art, 'object-cover select-none')}
        />
      ))}
    </span>
  );
}
