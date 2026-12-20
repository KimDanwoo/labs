import { STAKE_COPY } from '@views/gostop/config/copy';
import { Setting } from '@views/gostop/ui/setting';
import { StakeNote } from '@views/gostop/ui/StakeNote';
import { StakeSwitch } from '@views/gostop/ui/StakeSwitch';

export function GostopStake() {
  return (
    <Setting.Row>
      <Setting.Label>{STAKE_COPY.title}</Setting.Label>
      <StakeSwitch />
      <StakeNote />
    </Setting.Row>
  );
}
