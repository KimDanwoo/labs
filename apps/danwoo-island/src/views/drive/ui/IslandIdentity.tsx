import { ISLAND_MARK_ASSET } from '@views/drive/config/menu';
import { worldAsset } from '@views/drive/config/worldAsset';

export function IslandIdentity() {
  return (
    <header className="island-identity surface">
      <img className="island-symbol" src={worldAsset(ISLAND_MARK_ASSET)} alt="" aria-hidden="true" />
      <span>Danwoo Island</span>
    </header>
  );
}
