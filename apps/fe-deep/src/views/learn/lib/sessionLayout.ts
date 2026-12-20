import type { SessionLayout } from '@views/learn/config/sessionLayout';

export function sessionLayout(isHavrutaStage: boolean, isAsking: boolean): SessionLayout {
  const isConversation = isHavrutaStage || isAsking;
  return isConversation ? 'screen' : 'flow';
}
