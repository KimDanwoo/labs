import { CIRCUIT_ACTIONS } from '@views/drive/config/menu';
import { CircuitRecord } from '@views/drive/ui/CircuitRecord';
import { LineIcon } from '@views/drive/ui/LineIcon';

export function CircuitContent() {
  return (
    <>
      <h2 className="panel-title">동쪽 해안 서킷</h2>
      <p>동쪽 바닷가를 끼고 체크포인트를 따라 한 바퀴 달려요. 최고 기록의 유령 차가 함께 달려요.</p>
      <CircuitRecord />
      <div className="js-racing-buttons racing-buttons">
        {CIRCUIT_ACTIONS.map(({ hook, icon, label }) => (
          <button key={hook} type="button" className={`${hook} btn`}>
            <LineIcon name={icon} />
            {label}
          </button>
        ))}
      </div>
    </>
  );
}
