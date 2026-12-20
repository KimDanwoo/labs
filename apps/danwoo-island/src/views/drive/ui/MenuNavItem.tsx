import type { MenuSection } from '@views/drive/config/menu';
import { LineIcon } from '@views/drive/ui/LineIcon';

interface MenuNavItemProps {
  section: MenuSection;
}

export function MenuNavItem({ section: { name, label, icon } }: MenuNavItemProps) {
  return (
    <button type="button" className="js-navigation-item tab" data-name={name}>
      <LineIcon name={icon} />
      {label}
    </button>
  );
}
