import type { MenuSectionName } from '@views/drive/config/menu';
import { MENU_SECTION_CONTENTS } from '@views/drive/ui/menuSectionContents';

interface MenuSectionContentProps {
  name: MenuSectionName;
}

export function MenuSectionContent({ name }: MenuSectionContentProps) {
  const Content = MENU_SECTION_CONTENTS[name];
  return (
    <section className={`js-content menu-section ${name}-content`}>
      <Content />
    </section>
  );
}
