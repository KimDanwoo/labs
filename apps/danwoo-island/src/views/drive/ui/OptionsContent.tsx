import { LineIcon } from '@views/drive/ui/LineIcon';
import { OptionRow } from '@views/drive/ui/OptionRow';
import { OriginalCredits } from '@views/drive/ui/OriginalCredits';
import { PaintSelect } from '@views/drive/ui/PaintSelect';

export function OptionsContent() {
  return (
    <>
      <h2 className="panel-title">설정</h2>
      <div className="options">
        <OptionRow label="소리" hint="소리를 켜고 꺼요">
          <button
            type="button"
            className="js-audio-toggle audio-toggle btn btn-icon"
            aria-label="소리 끄기"
            aria-pressed="false"
          >
            <LineIcon name="soundOn" className="icon audio-on" />
            <LineIcon name="soundOff" className="icon audio-off" />
          </button>
        </OptionRow>
        <OptionRow label="그래픽 품질" hint="색이 채워진 쪽이 지금 품질이에요">
          <button type="button" className="js-quality-toggle quality-toggle btn">
            <span className="quality-option is-high">높음</span>
            <span className="quality-option is-low">낮음</span>
          </button>
        </OptionRow>
        <OptionRow label="차가 끼었어요" hint="가까운 출발 지점으로 옮겨요">
          <button type="button" className="js-respawn btn">
            복귀
          </button>
        </OptionRow>
        <OptionRow label="초기화" hint="물건은 움직인 것만 돌려요. 도장을 지우면 열린 도색도 닫혀요">
          <button type="button" className="js-reset btn">
            물건 제자리로
          </button>
          <button type="button" className="js-passport-reset btn">
            도장 지우기
          </button>
        </OptionRow>
        <OptionRow label={<label htmlFor="vehicle-paint">차량 도색</label>} hint="도장을 다 모으면 여권 잉크가 열려요">
          <PaintSelect />
        </OptionRow>
      </div>
      <OriginalCredits />
    </>
  );
}
