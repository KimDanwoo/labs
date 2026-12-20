import { MENU_SECTIONS } from '@views/drive/config/menu';
import { MenuNavItem } from '@views/drive/ui/MenuNavItem';

export function MenuNavigation() {
  return (
    <nav className="js-navigation tab-bar" aria-label="메뉴 구획">
      {MENU_SECTIONS.map((section) => (
        <MenuNavItem key={section.name} section={section} />
      ))}
    </nav>
  );
}
