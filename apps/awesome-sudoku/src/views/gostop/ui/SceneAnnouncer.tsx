import { useSceneContext } from '@views/gostop/model/hooks/useSceneContext';

export function SceneAnnouncer() {
  const { view } = useSceneContext();

  return (
    <p aria-live="polite" className="sr-only">
      {view.spoken}
    </p>
  );
}
