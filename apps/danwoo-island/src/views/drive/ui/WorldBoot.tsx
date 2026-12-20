'use client';

import { ISLAND_MARK_ASSET } from '@views/drive/config/menu';
import { worldAsset } from '@views/drive/config/worldAsset';
import { reloadPage } from '@views/drive/lib/reloadPage';
import { useWorldBoot } from '@views/drive/model/hooks/useWorldBoot';

export function WorldBoot() {
  const { hasFailed } = useWorldBoot();

  return (
    <div className="js-startup island-startup" role="status" aria-live="polite">
      <img className="island-startup-mark" src={worldAsset(ISLAND_MARK_ASSET)} alt="" aria-hidden="true" />
      <div className="island-startup-card">
        <span className="js-startup-label">{hasFailed ? '준비를 마치지 못했어요' : '풍경을 불러오고 있어요'}</span>
        <button
          type="button"
          className="js-startup-retry island-startup-retry btn"
          hidden={!hasFailed}
          onClick={reloadPage}
        >
          다시 불러오기
        </button>
      </div>
    </div>
  );
}
