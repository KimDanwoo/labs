import { PAINT_OPTIONS, PASSPORT_PAINT } from '@views/drive/config/menu';
import { LineIcon } from '@views/drive/ui/LineIcon';

export function PaintSelect() {
  return (
    <span className="select">
      <select id="vehicle-paint" className="js-paint-select btn">
        {PAINT_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
        <option value={PASSPORT_PAINT.value} disabled>
          {PASSPORT_PAINT.lockedLabel}
        </option>
      </select>
      <LineIcon name="chevronDown" />
    </span>
  );
}
