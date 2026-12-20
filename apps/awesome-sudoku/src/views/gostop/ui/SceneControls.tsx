import { useSceneContext } from '@views/gostop/model/hooks/useSceneContext';
import { SceneChoices } from '@views/gostop/ui/SceneChoices';
import { SceneNext } from '@views/gostop/ui/SceneNext';

export function SceneControls() {
  const { view, isTyping } = useSceneContext();
  const isChoiceReady = view.isChoosing && !isTyping;
  if (isChoiceReady) return <SceneChoices />;

  return <SceneNext />;
}
