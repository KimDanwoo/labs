import { CloseButton } from '@views/drive/ui/CloseButton';
import { MenuContents } from '@views/drive/ui/MenuContents';
import { MenuNavigation } from '@views/drive/ui/MenuNavigation';

export function Menu() {
  return (
    <div className="js-menu menu overlay">
      <div className="menu-panel panel surface" role="dialog" aria-modal="true" aria-label="메뉴">
        <header className="menu-bar">
          <MenuNavigation />
          <CloseButton />
        </header>
        <MenuContents />
      </div>
    </div>
  );
}
