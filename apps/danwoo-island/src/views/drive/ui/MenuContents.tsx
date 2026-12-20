import { MENU_SECTIONS } from '@views/drive/config/menu';
import { MenuSectionContent } from '@views/drive/ui/MenuSectionContent';

export function MenuContents() {
  return (
    <div className="js-contents">
      {MENU_SECTIONS.map(({ name }) => (
        <MenuSectionContent key={name} name={name} />
      ))}
    </div>
  );
}
