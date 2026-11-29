import { LuFastForward, LuX } from 'react-icons/lu';

import { Button } from '@shared/ui/button';
import { SCENE_COPY } from '@views/gostop/config/copy';
import { SCENE_TITLE_ID } from '@views/gostop/config/scene';
import { useSceneContext } from '@views/gostop/model/hooks/useSceneContext';

export function SceneHeader() {
  const { view, handleSkip, handleClose } = useSceneContext();

  return (
    <header className="flex h-14 items-center gap-1.5">
      <h2
        id={SCENE_TITLE_ID}
        className="flex min-w-0 flex-1 items-center gap-2 text-[13px] font-extrabold tracking-[-0.01em] text-white/70"
      >
        <span aria-hidden="true" className="size-2 shrink-0 rotate-45 bg-hwatu-red" />
        <span className="truncate">{view.title}</span>
      </h2>
      <Button variant="ink" size="m" onClick={handleSkip} className="h-11 bg-white/10 text-white/85 hover:bg-white/15">
        {SCENE_COPY.skip}
        <LuFastForward aria-hidden="true" />
      </Button>
      {view.isReplay && (
        <Button
          variant="ink"
          size="m"
          aria-label={SCENE_COPY.close}
          onClick={handleClose}
          className="size-11 bg-white/10 px-0 text-white/85 hover:bg-white/15"
        >
          <LuX aria-hidden="true" />
        </Button>
      )}
    </header>
  );
}
