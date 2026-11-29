import { Button } from '@shared/ui/button';
import { SCENE_COPY } from '@views/gostop/config/copy';
import { useSceneContext } from '@views/gostop/model/hooks/useSceneContext';

export function SceneChoices() {
  const { view, handleChoose } = useSceneContext();

  return (
    <div role="group" aria-label={SCENE_COPY.choiceLabel} className="grid grid-cols-2 gap-2">
      {view.options.map((option, order) => (
        <Button
          key={option.id}
          size="l"
          autoFocus={order === 0}
          onClick={() => handleChoose(option.id)}
          className="bg-lemon text-ink hover:opacity-90 focus-visible:outline-lemon"
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
