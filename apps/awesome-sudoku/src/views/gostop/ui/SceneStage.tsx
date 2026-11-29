import { useSceneContext } from '@views/gostop/model/hooks/useSceneContext';
import styles from '@views/gostop/styles/scene.module.css';
import { SceneArtFrame } from '@views/gostop/ui/SceneArtFrame';
import { SceneBackdrop } from '@views/gostop/ui/SceneBackdrop';
import { ScenePortrait } from '@views/gostop/ui/ScenePortrait';

export function SceneStage() {
  const { view } = useSceneContext();

  return (
    <div className={styles.stage}>
      <SceneBackdrop art={view.art} />
      {view.portrait ? <ScenePortrait portrait={view.portrait} /> : <SceneArtFrame />}
    </div>
  );
}
