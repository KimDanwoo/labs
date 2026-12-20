import { LEVEL_COPY } from '@views/gostop/config/copy';
import { levelHintOf } from '@views/gostop/lib/rivalCopy';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { LevelSwitch } from '@views/gostop/ui/LevelSwitch';
import { Setting } from '@views/gostop/ui/setting';

export function GostopLevel() {
  const { level, rivalCopy } = useGostopContext();

  return (
    <Setting.Row>
      <Setting.Label>{LEVEL_COPY.title}</Setting.Label>
      <LevelSwitch />
      <Setting.Note>{levelHintOf(level, rivalCopy)}</Setting.Note>
    </Setting.Row>
  );
}
