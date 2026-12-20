export function CircuitRecord() {
  return (
    <p className="circuit-best">
      <span className="label">최고 기록</span>
      <strong className="js-circuit-best numeral" />
      <button type="button" className="js-circuit-clear btn" hidden>
        기록 지우기
      </button>
    </p>
  );
}
