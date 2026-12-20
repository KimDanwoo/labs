import { CloseButton } from '@views/drive/ui/CloseButton';
import { MapCard } from '@views/drive/ui/MapCard';
import { MapPassport } from '@views/drive/ui/MapPassport';
import { MapPlaces } from '@views/drive/ui/MapPlaces';

export function MapModal() {
  return (
    <div className="js-modal modal map" data-name="map">
      <div className="map-hud" role="dialog" aria-modal="true" aria-label="지도">
        <MapPassport />
        <div className="js-map-pins map-pins" />
        <div className="js-map-car map-car" aria-hidden="true" />
        <MapPlaces />
        <MapCard />
        <p className="map-hint surface label">
          끌어서 둘러보고 핀을 눌러 이동
          <span className="map-hint-keys">
            <kbd className="keycap">M</kbd> 닫기
          </span>
        </p>
        <CloseButton className="btn btn-icon btn-float" />
      </div>
    </div>
  );
}
