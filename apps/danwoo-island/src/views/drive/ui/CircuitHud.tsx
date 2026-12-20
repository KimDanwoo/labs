import { CircuitResetButton } from '@views/drive/ui/CircuitResetButton';

export function CircuitHud() {
  return (
    <div className="js-circuit-hud circuit-hud">
      <div className="js-status circuit-hud-status surface">
        <span className="label">체크포인트</span>
        <span className="js-progress circuit-hud-progress numeral" />
        <span className="circuit-hud-clock numeral" role="timer">
          <span className="js-clock" aria-hidden="true" />
          <span className="js-clock-text visually-hidden" />
        </span>
        <span className="js-best circuit-hud-best numeral" hidden>
          최고 <span className="js-best-time" />
        </span>
      </div>
      <div className="js-split circuit-hud-split surface numeral" role="status" />
      <div className="js-count circuit-hud-count" aria-hidden="true">
        <span className="js-count-label circuit-hud-count-label" />
      </div>
      <div className="js-arrow way-arrow surface" aria-hidden="true" />
      <CircuitResetButton />
    </div>
  );
}
