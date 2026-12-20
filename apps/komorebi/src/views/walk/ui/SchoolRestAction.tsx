import { useWalkContext } from '@views/walk/model/hooks/useWalkContext';
import type { JSX } from 'react';

interface SchoolRestActionProps {
  isResting: boolean;
  label: string;
}

export function SchoolRestAction({ isResting, label }: SchoolRestActionProps): JSX.Element {
  const { activities, ambience } = useWalkContext();
  function handleSchoolRestAction() {
    if (isResting) {
      ambience.toggle();
      return;
    }
    activities.restWithFriend();
  }
  const soundLabel = ambience.isOn ? '자연 소리 끄기' : '자연 소리 켜기';
  return (
    <button className="wardrobe-done" onClick={handleSchoolRestAction}>
      {isResting ? soundLabel : label}
    </button>
  );
}
