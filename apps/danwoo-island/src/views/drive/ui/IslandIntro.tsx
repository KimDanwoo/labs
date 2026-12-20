export function IslandIntro() {
  return (
    <div className="js-intro island-intro" hidden>
      <div className="island-intro-copy surface">
        <p className="panel-title">Danwoo Island</p>
        <p>차를 몰고 섬 곳곳을 둘러보세요</p>
        <button type="button" className="island-intro-start btn btn-primary" aria-label="섬으로 내려가 운전 시작하기">
          <span>섬으로 내려가기</span>
          <kbd className="js-intro-key keycap" aria-hidden="true">
            Enter
          </kbd>
        </button>
        <div className="island-intro-status label">
          <span className="island-intro-progress" />
          섬을 준비하고 있어요
        </div>
      </div>
      <p className="island-intro-skip surface label" aria-hidden="true">
        한 번 더 누르면 바로 도착해요
      </p>
    </div>
  );
}
