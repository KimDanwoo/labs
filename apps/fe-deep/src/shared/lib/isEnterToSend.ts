import { SUBMIT_KEY } from '@shared/config/keyboard';

interface EnterKeyEvent {
  key: string;
  shiftKey: boolean;
  nativeEvent: { isComposing: boolean };
}

export function isEnterToSend(event: EnterKeyEvent) {
  const isComposing = event.nativeEvent.isComposing;
  const isLineBreak = event.shiftKey;
  const isSubmitKey = event.key === SUBMIT_KEY;
  return isSubmitKey && !isLineBreak && !isComposing;
}
