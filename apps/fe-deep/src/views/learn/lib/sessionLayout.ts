import type { SessionLayout } from '@views/learn/config/sessionLayout';

export function sessionLayout(isHavrutaStage: boolean): SessionLayout {
  return isHavrutaStage ? 'screen' : 'flow';
}
