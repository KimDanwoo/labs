import { DIALOG } from '@views/walk/config/walk';
import { useModal } from '@views/walk/model/hooks/useModal';
import { useWalkContext } from '@views/walk/model/hooks/useWalkContext';
import { AtlasGuides } from '@views/walk/ui/AtlasGuides';
import { DialogHeading } from '@views/walk/ui/DialogHeading';
import { Icon } from '@views/walk/ui/Icon';
import { MapDestinations } from '@views/walk/ui/MapDestinations';
import { useId } from 'react';

export function WalkAtlas() {
  const { dialog, closeAtlas: onClose, returnHome } = useWalkContext();
  const ref = useModal(dialog === DIALOG.map);
  const titleId = useId();
  return (
    <dialog
      className="map-dialog"
      ref={ref}
      aria-labelledby={titleId}
      onCancel={onClose}
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <DialogHeading title="여름을 걷는 지도" titleId={titleId} closeLabel="지도 닫기" onClose={onClose} />
      <p className="dialog-intro">목적지를 누르면 길을 따라 걸어가요.</p>
      <AtlasGuides />
      <MapDestinations />
      <div className="map-footer">
        <button onClick={returnHome}>
          <Icon name="home" /> 마을 입구로
        </button>
      </div>
    </dialog>
  );
}
