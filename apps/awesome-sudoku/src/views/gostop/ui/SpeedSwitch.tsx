import { PillTab, PillTabList } from '@shared/ui/pill-tab';
import { SETTINGS_COPY } from '@views/gostop/config/copy';
import { SPEED_OPTIONS } from '@views/gostop/config/table';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';

export function SpeedSwitch() {
  const { speed, setSpeed } = useGostopContext();

  return (
    <PillTabList aria-label={SETTINGS_COPY.speed} className="flex gap-1 rounded-full bg-face p-1">
      {SPEED_OPTIONS.map((option) => (
        <PillTab
          key={option.value}
          isSelected={option.value === speed}
          onClick={() => setSpeed(option.value)}
          className="h-9 narrow-phone:px-2.5"
        >
          {option.label}
        </PillTab>
      ))}
    </PillTabList>
  );
}
