import { preload } from 'react-dom';

import { CRITICAL_WORLD_ASSETS, worldAsset } from '@views/drive/config/worldAsset';
import '@views/drive/styles/circuit.css';
import '@views/drive/styles/intro.css';
import '@views/drive/styles/panels.css';
import '@views/drive/styles/passport.css';
import '@views/drive/styles/world.css';
import { CircuitHud } from '@views/drive/ui/CircuitHud';
import { HudButton } from '@views/drive/ui/HudButton';
import { IslandIdentity } from '@views/drive/ui/IslandIdentity';
import { IslandIntro } from '@views/drive/ui/IslandIntro';
import { Menu } from '@views/drive/ui/Menu';
import { Modals } from '@views/drive/ui/Modals';
import { ShowcaseControls } from '@views/drive/ui/ShowcaseControls';
import { StampToast } from '@views/drive/ui/StampToast';
import { TouchButtons } from '@views/drive/ui/TouchButtons';
import { WorldBoot } from '@views/drive/ui/WorldBoot';

export function DriveView() {
  for (const asset of CRITICAL_WORLD_ASSETS) preload(worldAsset(asset), { as: 'fetch', crossOrigin: 'anonymous' });

  return (
    <>
      <h1 className="visually-hidden">Danwoo Island — 3D 포트폴리오</h1>
      <IslandIdentity />
      <div className="game">
        <canvas
          className="js-canvas"
          role="img"
          aria-label="Danwoo Island 3D 섬. 방향키나 WASD로 차를 몰아 섬의 구역을 둘러볼 수 있어요."
        />
        <IslandIntro />
        <CircuitHud />
        <TouchButtons />
        <ShowcaseControls />
        <HudButton className="js-menu-trigger menu-trigger" icon="menu" label="메뉴 열기" />
        <HudButton className="js-map-trigger map-trigger" icon="map" label="지도 열기" />
        <Menu />
        <Modals />
        <div className="js-notifications notifications">
          <div className="js-items items" role="status" aria-live="polite" />
        </div>
        <div className="js-hints notifications is-hints">
          <div className="js-items items" role="status" aria-live="polite" />
        </div>
        <StampToast />
      </div>
      <WorldBoot />
    </>
  );
}
