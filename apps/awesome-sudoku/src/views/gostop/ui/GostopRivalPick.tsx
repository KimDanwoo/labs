import { RIVAL_PICK_COPY } from '@views/gostop/config/copy';
import { RivalSwitch } from '@views/gostop/ui/RivalSwitch';
import { Setting } from '@views/gostop/ui/setting';

export function GostopRivalPick() {
  return (
    <Setting.Row>
      <Setting.Label>{RIVAL_PICK_COPY.title}</Setting.Label>
      <RivalSwitch />
    </Setting.Row>
  );
}
