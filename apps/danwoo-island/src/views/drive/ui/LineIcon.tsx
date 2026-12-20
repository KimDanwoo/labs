import { iconShape } from '@views/drive/lib/iconShape';

interface LineIconProps {
  name: string;
  className?: string;
}

export function LineIcon({ name, className = 'icon' }: LineIconProps) {
  const shape = iconShape(name);
  if (!shape) return null;

  return (
    <svg className={className} viewBox={shape.viewBox} aria-hidden="true">
      <path d={shape.path} />
    </svg>
  );
}
