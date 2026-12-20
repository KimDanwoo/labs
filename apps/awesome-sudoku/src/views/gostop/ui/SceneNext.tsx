import { LuChevronRight } from 'react-icons/lu';

import { Button } from '@shared/ui/button';
import { useSceneContext } from '@views/gostop/model/hooks/useSceneContext';

export function SceneNext() {
  const { view, handleAdvance } = useSceneContext();

  return (
    <div className="flex justify-end">
      <Button
        size="l"
        autoFocus
        data-scene-focus=""
        onClick={handleAdvance}
        className="min-w-28 bg-lemon text-ink hover:opacity-90 focus-visible:outline-lemon"
      >
        {view.nextLabel}
        <LuChevronRight aria-hidden="true" />
      </Button>
    </div>
  );
}
