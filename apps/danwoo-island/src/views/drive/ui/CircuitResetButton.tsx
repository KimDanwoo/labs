export function CircuitResetButton() {
  return (
    <button type="button" tabIndex={-1} className="js-reset circuit-hud-reset btn btn-float">
      <span className="circuit-hud-reset-fill" />
      <kbd className="keycap is-keyboard">R</kbd>
      <kbd className="keycap is-gamepad">SELECT</kbd>
      <span>체크포인트로 · 길게 누르면 다시 시작</span>
    </button>
  );
}
