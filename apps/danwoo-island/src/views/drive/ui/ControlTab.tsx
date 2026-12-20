import type { ControlTab as Tab } from '@views/drive/config/controls';
import { LineIcon } from '@views/drive/ui/LineIcon';

interface ControlTabProps {
  tab: Tab;
}

export function ControlTab({ tab: { name, label, icon } }: ControlTabProps) {
  return (
    <button type="button" className="js-tabs-navigation-item tab" data-tabs-name={name}>
      <LineIcon name={icon} />
      {label}
    </button>
  );
}
