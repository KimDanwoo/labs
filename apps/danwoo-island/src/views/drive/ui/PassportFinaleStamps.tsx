import { STAMP_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import { finaleSpot } from '@views/drive/lib/passport/stampLook';
import { StampMark } from '@views/drive/ui/StampMark';

export function PassportFinaleStamps() {
  return (
    <ul className="passport-finale-stamps" aria-label="모은 도장">
      {STAMP_PLACES.map((place, order) => (
        <li key={place.respawnName} className="passport-finale-stamp" style={finaleSpot(place.respawnName, order)}>
          <StampMark name={place.respawnName} isCore={place.isCore} rim={place.name} isStamped />
          <span className="passport-finale-name visually-hidden">{place.name}</span>
        </li>
      ))}
    </ul>
  );
}
