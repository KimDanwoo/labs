import { DIALOG, SHELTER_CAPTION, WEATHER, WET_STREAM_CAPTION, isScenicRest } from '@views/walk/config/walk';
import { MOVE_KEYS, gameKey, hasShortcutModifier } from '@views/walk/lib/input';
import { useModal } from '@views/walk/model/hooks/useModal';
import { useWalkContext } from '@views/walk/model/hooks/useWalkContext';
import { REGION } from '@views/walk/model/world/world';
import { DialogHeading } from '@views/walk/ui/DialogHeading';
import { useId, type JSX, type KeyboardEvent } from 'react';

export function WalkObservation(): JSX.Element | null {
  const { dialog, status, ambience, closeDialog, today, guideTo, engine } = useWalkContext();
  const isObserving = isScenicRest(dialog);
  const ref = useModal(isObserving);
  const titleId = useId();
  const isSheltered = dialog === DIALOG.shelter;
  const isAfterRain = today.weather === WEATHER.afterRain;
  const canWalkToWater = isSheltered && isAfterRain;
  const isAtWetStream = status.region === REGION.shallows && isAfterRain;
  const streamCaption = isAtWetStream ? WET_STREAM_CAPTION : '';
  const caption = isSheltered ? SHELTER_CAPTION[today.weather] : streamCaption;

  function handleClose() {
    closeDialog(dialog);
  }
  function handleWalkToWater() {
    handleClose();
    guideTo(REGION.shallows);
  }
  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    const key = gameKey(event);
    const canResume = MOVE_KEYS.includes(key) && !hasShortcutModifier(event);
    if (!canResume) return;
    event.preventDefault();
    event.stopPropagation();
    handleClose();
    engine.current?.setInput(key, true);
  }
  if (!isObserving) return null;
  return (
    <dialog
      ref={ref}
      className="map-dialog schoolmate-dialog scenic-rest"
      aria-labelledby={titleId}
      onKeyDown={handleKeyDown}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
    >
      <DialogHeading
        title={status.nearby?.name ?? '풍경 감상'}
        titleId={titleId}
        closeLabel="풍경 보기 닫기"
        onClose={handleClose}
      />
      <p className="scenic-caption" aria-live="polite">
        {caption}
      </p>
      <div className="schoolmate-actions">
        <button className="wardrobe-done" onClick={ambience.toggle}>
          {ambience.isOn ? '자연 소리 끄기' : '자연 소리 켜기'}
        </button>
        <button className="wardrobe-done" onClick={handleClose}>
          산책 계속하기
        </button>
      </div>
      {canWalkToWater && (
        <button className="wardrobe-done scenic-route" onClick={handleWalkToWater}>
          여울까지 걷기
        </button>
      )}
    </dialog>
  );
}
