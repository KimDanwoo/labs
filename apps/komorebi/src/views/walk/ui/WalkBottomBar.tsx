import { useWalkContext } from '@views/walk/model/hooks/useWalkContext';
import { WORLDS } from '@views/walk/model/world/worlds';
import { ControlsHint } from '@views/walk/ui/ControlsHint';

export function WalkBottomBar() {
  const { status, isFirstVisit, isReady, hasStarted } = useWalkContext();
  const place = status.nearby?.short ?? WORLDS[status.region].name;
  const shouldShowHint = isFirstVisit && isReady && !hasStarted;

  return (
    <footer className="bottom-bar">
      <div className="location">
        <span className="location-marker">⌖</span>
        <div>
          <span className="small-label">지금, 여기</span>
          <strong>{place}</strong>
        </div>
      </div>
      {shouldShowHint && <ControlsHint />}
    </footer>
  );
}
