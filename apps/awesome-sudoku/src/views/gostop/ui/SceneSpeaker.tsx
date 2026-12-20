import { cn } from '@shared/lib/cn';
import { useSceneContext } from '@views/gostop/model/hooks/useSceneContext';
import styles from '@views/gostop/styles/scene.module.css';
import { RivalFace } from '@views/gostop/ui/RivalFace';

export function SceneSpeaker() {
  const { view } = useSceneContext();
  const hasName = view.speakerName !== '';

  return (
    <p aria-hidden="true" className="flex h-9 items-center gap-2">
      {view.speakerRival && (
        <RivalFace key={view.speakerRival} rival={view.speakerRival} mood={view.speakerMood} className="size-9" />
      )}
      {hasName && (
        <span
          key={`name-${view.speaker}`}
          className={cn(
            'inline-flex h-7 items-center rounded-full bg-lemon px-3 text-[14px] font-extrabold tracking-[-0.02em] text-ink',
            styles.nameTag,
          )}
        >
          {view.speakerName}
        </span>
      )}
    </p>
  );
}
