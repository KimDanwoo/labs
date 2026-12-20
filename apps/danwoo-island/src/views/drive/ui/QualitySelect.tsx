import { QUALITY_CHOICE } from '@views/drive/config/menu';
import { LineIcon } from '@views/drive/ui/LineIcon';

export function QualitySelect() {
  return (
    <span className="select">
      <select className="js-quality-select btn" aria-label="그래픽 품질" defaultValue={QUALITY_CHOICE.auto}>
        <option value={QUALITY_CHOICE.auto}>자동</option>
        <option value={QUALITY_CHOICE.high}>높음</option>
        <option value={QUALITY_CHOICE.low}>낮음</option>
      </select>
      <LineIcon name="chevronDown" />
    </span>
  );
}
