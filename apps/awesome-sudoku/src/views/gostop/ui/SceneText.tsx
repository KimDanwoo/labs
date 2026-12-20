import { cn } from '@shared/lib/cn';
import { SPEAKER } from '@views/gostop/config/scene';
import { useSceneContext } from '@views/gostop/model/hooks/useSceneContext';
import styles from '@views/gostop/styles/scene.module.css';

export function SceneText() {
  const { view, typed, rest, isTyping } = useSceneContext();
  const isNarration = view.speaker === SPEAKER.NARRATOR;

  return (
    <p
      aria-hidden="true"
      data-narration={isNarration}
      className="min-h-[4.65em] text-[16px] leading-[1.55] font-semibold tracking-[-0.01em] break-keep text-white data-[narration=true]:font-medium data-[narration=true]:text-white/75 lg:text-[18px]"
    >
      <span key={view.lineKey} className={cn('block', styles.line)}>
        {typed}
        {isTyping && <span className={styles.caret} />}
        <span className={styles.rest}>{rest}</span>
      </span>
    </p>
  );
}
