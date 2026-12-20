import { EMPTY_SLOT_HINT } from '@views/drive/config/passport';
import type { IslandPlace } from '@views/drive/lib/engine/game/islandPlaces';
import { slotLabel, stampDate } from '@views/drive/lib/passport/passportText';
import { usePassport } from '@views/drive/model/hooks/usePassport';
import { passportStore } from '@views/drive/model/store/passportStore';
import { StampMark } from '@views/drive/ui/StampMark';

interface PassportSlotProps {
  place: IslandPlace;
}

export function PassportSlot({ place }: PassportSlotProps) {
  const { stamps } = usePassport();
  const isStamped = Object.hasOwn(stamps, place.respawnName);
  const at = stamps[place.respawnName] ?? null;

  return (
    <li className={isStamped ? 'passport-slot is-stamped' : 'passport-slot'}>
      <button
        type="button"
        className="passport-slot-button card"
        aria-label={slotLabel(place, isStamped, at)}
        onClick={() => passportStore.pickPlace(place.respawnName)}
      >
        <StampMark name={place.respawnName} isCore={place.isCore} isStamped={isStamped} rim={place.name} />
        <span className="passport-slot-name">{place.name}</span>
        <span className="passport-slot-date label">{isStamped ? stampDate(at) || '다녀옴' : EMPTY_SLOT_HINT}</span>
        <span className="passport-slot-note label">{isStamped ? place.highlight : place.description}</span>
      </button>
    </li>
  );
}
