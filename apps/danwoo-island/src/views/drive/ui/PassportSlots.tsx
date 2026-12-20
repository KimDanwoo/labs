import { STAMP_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import { PassportSlot } from '@views/drive/ui/PassportSlot';

interface PassportSlotsProps {
  isCore: boolean;
}

export function PassportSlots({ isCore }: PassportSlotsProps) {
  const places = STAMP_PLACES.filter((place) => (place.isCore ?? false) === isCore);

  return (
    <ul className="passport-slots">
      {places.map((place) => (
        <PassportSlot key={place.respawnName} place={place} />
      ))}
    </ul>
  );
}
