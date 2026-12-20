import { GUIDE_STEP, type GuideStep } from '@views/drive/lib/engine/game/guideRules';
import { INPUT_MODE, type InputMode } from '@views/drive/lib/engine/game/inputs/inputTypes';
import { createElement } from '@views/drive/lib/engine/game/utilities/createElement';

type HintPart = string | { key: string };

interface HintContext {
  readonly mode: InputMode;
  readonly confirmKey: string;
  readonly accelerateKey: string;
  readonly target: string;
}

type HintWording = (context: HintContext) => readonly HintPart[];

export const HINT_TYPE = 'hint';
export const HINT_DURATION: Record<GuideStep, number> = {
  [GUIDE_STEP.drive]: Infinity,
  [GUIDE_STEP.interact]: Infinity,
  [GUIDE_STEP.map]: 10,
};
export const NUDGE_DURATION = 2.5;

const quoted = (label: string): string => `‘${label}’`;

const HINTS: Record<GuideStep, Record<InputMode, HintWording>> = {
  [GUIDE_STEP.drive]: {
    [INPUT_MODE.mouseKeyboard]: () => [{ key: 'WASD' }, ' 또는 ', { key: '방향키' }, '로 달려 보세요'],
    [INPUT_MODE.touch]: () => ['화면을 ', { key: '한 손가락' }, '으로 끌어 달려 보세요'],
    [INPUT_MODE.gamepad]: ({ accelerateKey }) => [
      { key: accelerateKey },
      '로 달리고 ',
      { key: '왼쪽 스틱' },
      '으로 꺾어요',
    ],
  },
  [GUIDE_STEP.interact]: {
    [INPUT_MODE.mouseKeyboard]: ({ target }) => ['화살표가 가리키는 ', quoted(target), '에 다가가 ', { key: 'Enter' }],
    [INPUT_MODE.touch]: ({ target }) => ['화살표가 가리키는 ', quoted(target), '에 다가가 ', { key: '확인' }],
    [INPUT_MODE.gamepad]: ({ target, confirmKey }) => [
      '화살표가 가리키는 ',
      quoted(target),
      '에 다가가 ',
      { key: confirmKey },
    ],
  },
  [GUIDE_STEP.map]: {
    [INPUT_MODE.mouseKeyboard]: () => [{ key: 'M' }, '으로 지도와 여권 수첩을 펴 보세요'],
    [INPUT_MODE.touch]: () => ['오른쪽 위 ', { key: '지도' }, ' 버튼으로 여권 수첩을 펴 보세요'],
    [INPUT_MODE.gamepad]: () => ['오른쪽 위 ', { key: '지도' }, ' 버튼에 여권 수첩이 있어요'],
  },
};

export function hintParts(step: GuideStep, context: HintContext): readonly HintPart[] {
  return HINTS[step][context.mode](context);
}

export function nudgeParts(target: string): readonly HintPart[] {
  return [quoted(target), '에 조금 더 가까이 가 주세요'];
}

export function hintNotice(parts: readonly HintPart[]): HTMLElement {
  const children = parts.map((part) => (typeof part === 'string' ? part : createElement('kbd', 'keycap', [part.key])));
  return createElement('p', 'notice-hint', children);
}
