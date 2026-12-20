import { BlogModal } from '@views/drive/ui/BlogModal';
import { CircuitEndModal } from '@views/drive/ui/CircuitEndModal';
import { JukeboxModal } from '@views/drive/ui/JukeboxModal';
import { LogbookModal } from '@views/drive/ui/LogbookModal';
import { MapModal } from '@views/drive/ui/MapModal';

export function Modals() {
  return (
    <div className="js-modals modals overlay">
      <CircuitEndModal />
      <JukeboxModal />
      <BlogModal />
      <LogbookModal />
      <MapModal />
    </div>
  );
}
