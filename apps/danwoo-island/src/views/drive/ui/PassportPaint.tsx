import { PASSPORT_PAINT } from '@views/drive/config/menu';
import { PASSPORT_MARK } from '@views/drive/config/stampMarks';
import { StampMark } from '@views/drive/ui/StampMark';

export function PassportPaint() {
  return (
    <div className="passport-paint">
      <span className="passport-paint-swatch well">
        <StampMark name={PASSPORT_MARK} isStamped />
      </span>
      <p className="notice-text">
        <span className="label">열린 도색</span>
        <strong className="subhead">{PASSPORT_PAINT.label}</strong>
        <span className="label">설정 › 차량 도색에서 고를 수 있어요</span>
      </p>
    </div>
  );
}
