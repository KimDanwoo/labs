import { VizFrameView } from '@features/learn-content/ui/viz/VizFrameView';

export function VizPlayerStage() {
  return (
    <div className="min-h-32 overflow-x-auto p-4">
      <VizFrameView />
    </div>
  );
}
