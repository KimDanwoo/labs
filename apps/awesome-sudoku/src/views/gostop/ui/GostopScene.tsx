import { Scene } from '@views/gostop/ui/scene';

export function GostopScene() {
  return (
    <Scene.Root>
      <Scene.Header />
      <Scene.Stage />
      <Scene.Box>
        <Scene.Speaker />
        <Scene.Text />
        <Scene.Controls />
      </Scene.Box>
      <Scene.Announcer />
    </Scene.Root>
  );
}
