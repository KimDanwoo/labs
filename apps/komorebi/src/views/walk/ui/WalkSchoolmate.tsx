import { FRIEND_ACTIVITY } from '@views/walk/config/walk';
import { useWalkContext } from '@views/walk/model/hooks/useWalkContext';
import { SchoolmateDialog } from '@views/walk/ui/SchoolmateDialog';

export function WalkSchoolmate() {
  const { activities, friendRegion } = useWalkContext();
  const { activeFriend, friendActivity } = activities;
  if (!activeFriend) return null;
  if (!friendRegion) return null;
  if (friendActivity.kind === FRIEND_ACTIVITY.ball) return null;
  return <SchoolmateDialog key={friendActivity.kind} friend={activeFriend} region={friendRegion} />;
}
