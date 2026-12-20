'use client';

import { SCENE_KEY, SCENE_TITLE_ID } from '@views/gostop/config/scene';
import { isControlTarget } from '@views/gostop/lib/focus';
import { useModalDialog } from '@views/gostop/model/hooks/useModalDialog';
import { useSceneContext } from '@views/gostop/model/hooks/useSceneContext';
import { useSceneKeys } from '@views/gostop/model/hooks/useSceneKeys';
import styles from '@views/gostop/styles/scene.module.css';
import { useMemo, useRef, type MouseEvent, type ReactNode, type SyntheticEvent } from 'react';

interface SceneFrameProps {
  children: ReactNode;
}

export function SceneFrame({ children }: SceneFrameProps) {
  const { handleAdvance, handleSkip } = useSceneContext();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const keyHandlers = useMemo(
    () => ({ [SCENE_KEY.ADVANCE]: handleAdvance, [SCENE_KEY.SKIP]: handleSkip }),
    [handleAdvance, handleSkip],
  );
  useModalDialog(dialogRef);
  useSceneKeys(dialogRef, keyHandlers);

  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (!isControlTarget(event.target)) handleAdvance();
  };

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => event.preventDefault();

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={SCENE_TITLE_ID}
      className={styles.dialog}
      onClick={handleClick}
      onCancel={handleCancel}
    >
      <div className={styles.shell}>{children}</div>
    </dialog>
  );
}
