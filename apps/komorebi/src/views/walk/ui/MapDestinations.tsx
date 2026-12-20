import { useWalkContext } from '@views/walk/model/hooks/useWalkContext';
import { LANDMARKS } from '@views/walk/model/world/landmarks';
import { Icon } from '@views/walk/ui/Icon';

export function MapDestinations() {
  const { isReady, guideTo } = useWalkContext();
  return (
    <div className="map-destinations">
      {LANDMARKS.map((place) => (
        <button key={place.id} className="map-destination" disabled={!isReady} onClick={() => guideTo(place.id)}>
          <span className="map-destination-icon" aria-hidden="true">
            {place.icon}
          </span>
          <span>{place.name}</span>
          <Icon name="arrow" />
        </button>
      ))}
    </div>
  );
}
