export function CircuitEndModal() {
  return (
    <div className="js-modal modal circuit-end" data-name="circuit-end">
      <div className="circuit-sheet panel surface" role="dialog" aria-labelledby="circuit-end-title">
        <div>
          <div id="circuit-end-title" className="js-title circuit-end-title subhead">
            완주했어요
          </div>
          <div className="js-time circuit-end-time" />
        </div>
        <dl className="circuit-result">
          <dt className="label">최고 기록</dt>
          <dd className="js-best" />
          <dt className="label">차이</dt>
          <dd className="js-diff" />
        </dl>
        <div className="circuit-end-actions">
          <button type="button" className="js-button-restart js-main-focus btn btn-primary">
            다시 달리기
          </button>
          <button type="button" className="js-close btn">
            돌아가기
          </button>
        </div>
      </div>
    </div>
  );
}
