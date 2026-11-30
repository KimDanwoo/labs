import { SCHOOL_REST, schoolmateGreeting } from '@views/walk/config/schoolmate';
import { FRIEND_ACTIVITY, TIME } from '@views/walk/config/walk';
import { gameKey } from '@views/walk/lib/input';
import { useModal } from '@views/walk/model/hooks/useModal';
import { useWalkContext } from '@views/walk/model/hooks/useWalkContext';
import { SCHOOLMATE_ID, type SchoolmateSpec, type SchoolRegion } from '@views/walk/model/schoolmateRoster';
import { DialogHeading } from '@views/walk/ui/DialogHeading';
import { SchoolRestAction } from '@views/walk/ui/SchoolRestAction';
import { useId, type JSX } from 'react';

interface SchoolmateDialogProps {
  friend: SchoolmateSpec;
  region: SchoolRegion;
}

export function SchoolmateDialog({ friend, region }: SchoolmateDialogProps): JSX.Element {
  const { today, canMeetInYard, activities } = useWalkContext();
  const { kind } = activities.friendActivity;
  const isResting = kind === FRIEND_ACTIVITY.rest;

  const canPlay = canMeetInYard && friend.id === SCHOOLMATE_ID.boy && !isResting;
  const rest = SCHOOL_REST[friend.id];
  const greeting = schoolmateGreeting({ id: friend.id, region, time: today.time, weather: today.weather });
  const restLine = today.time === TIME.evening ? rest.evening : rest.day;
  const copy = isResting
    ? {
        title: rest.title,
        close: '쉼 끝내기',
        action: '산책 계속하기',
        text: restLine,
        eyebrow: '학교 운동장',
      }
    : {
        title: `${friend.name}의 인사`,
        close: '친구 인사 닫기',
        action: '또 보자',
        text: greeting,
        eyebrow: '학교에서 만난 친구',
      };
  const onClose = activities.closeFriend;
  const ref = useModal(true);
  const titleId = useId();
  return (
    <dialog
      className="map-dialog schoolmate-dialog"
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        const isCloseKey = gameKey(event) === 'e' && !event.repeat;
        if (!isCloseKey) return;
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
    >
      <DialogHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        titleId={titleId}
        closeLabel={copy.close}
        onClose={onClose}
      />
      <p>{copy.text}</p>
      <div className="schoolmate-actions">
        {canMeetInYard && <SchoolRestAction isResting={isResting} label={rest.action} />}
        <button className="wardrobe-done" onClick={onClose}>
          {copy.action} <kbd>E</kbd>
        </button>
      </div>
      {canPlay && (
        <button className="schoolmate-optional" onClick={() => activities.playBall(friend)}>
          공 주고받기
        </button>
      )}
    </dialog>
  );
}
