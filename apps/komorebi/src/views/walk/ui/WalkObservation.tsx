import { DIALOG } from '@views/walk/config/walk';
import { useModal } from '@views/walk/model/hooks/useModal';
import { useWalkContext } from '@views/walk/model/hooks/useWalkContext';
import { DialogHeading } from '@views/walk/ui/DialogHeading';
import { useId, type JSX } from 'react';

export function WalkObservation(): JSX.Element | null {
  const { dialog, status, ambience, closeDialog } = useWalkContext();
  const isObserving = dialog === DIALOG.observe;
  const ref = useModal(isObserving);
  const titleId = useId();
  function handleClose() {
    closeDialog(DIALOG.observe);
  }
  if (!isObserving) return null;
  return (
    <dialog
      ref={ref}
      className="map-dialog schoolmate-dialog scenic-rest"
      aria-labelledby={titleId}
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
      <div className="schoolmate-actions">
        <button className="wardrobe-done" onClick={ambience.toggle}>
          {ambience.isOn ? '자연 소리 끄기' : '자연 소리 켜기'}
        </button>
        <button className="wardrobe-done" onClick={handleClose}>
          산책 계속하기
        </button>
      </div>
    </dialog>
  );
}
