import { LEVEL_COPY, LEVEL_HINT } from '@views/gostop/config/copy';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { LevelSwitch } from '@views/gostop/ui/LevelSwitch';
import { Setting } from '@views/gostop/ui/setting';

export function GostopLevel() {
  const { level } = useGostopContext();

  return (
    <Setting.Row>
      <Setting.Label>{LEVEL_COPY.title}</Setting.Label>
      <LevelSwitch />
      <Setting.Note>{LEVEL_HINT[level]}</Setting.Note>
    </Setting.Row>
  );
}
