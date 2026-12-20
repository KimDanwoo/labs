import { LineIcon } from '@views/drive/ui/LineIcon';

interface HudButtonProps {
  className: string;
  icon: string;
  label: string;
}

export function HudButton({ className, icon, label }: HudButtonProps) {
  return (
    <button type="button" className={`${className} hud-button surface`} aria-label={label}>
      <LineIcon name={icon} />
    </button>
  );
}
