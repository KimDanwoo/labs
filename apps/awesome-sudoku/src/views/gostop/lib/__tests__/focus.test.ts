import { focusHandStart, isKeyboardClick, shouldFocusHand } from '@views/gostop/lib/focus';
import { afterEach, describe, expect, it } from 'vitest';

describe('딜 뒤 손패 포커스', () => {
  it('키보드로 누른 클릭만 키보드 시작으로 본다', () => {
    expect(isKeyboardClick({ detail: 0 })).toBe(true);
    expect(isKeyboardClick({ detail: 1 })).toBe(false);
  });

  it('요청이 있고 딜 재생이 끝났으며 손패가 있을 때만 옮긴다', () => {
    expect(shouldFocusHand(true, true, 10)).toBe(true);
    expect(shouldFocusHand(false, true, 10)).toBe(false);
    expect(shouldFocusHand(true, false, 10)).toBe(false);
    expect(shouldFocusHand(true, true, 0)).toBe(false);
  });
});

const HAND_BUTTON_COUNT = 3;

function mountHand(): { list: HTMLUListElement; buttons: HTMLButtonElement[] } {
  const list = document.createElement('ul');
  const buttons = Array.from({ length: HAND_BUTTON_COUNT }, () => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    item.append(button);
    list.append(item);
    return button;
  });
  document.body.append(list);
  return { list, buttons };
}

describe('키보드로 낸 뒤 손패 포커스 되돌리기', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('포커스가 손패 밖으로 빠졌으면 첫 패로 돌려놓는다', () => {
    const { list, buttons } = mountHand();
    focusHandStart(list);
    expect(document.activeElement).toBe(buttons[0]);
  });

  it('이웃 패에 포커스가 남아 있으면 옮기지 않는다', () => {
    const { list, buttons } = mountHand();
    buttons[2]?.focus();
    focusHandStart(list);
    expect(document.activeElement).toBe(buttons[2]);
  });

  it('열어 둔 창 안에 포커스가 있으면 손패로 끌어오지 않는다', () => {
    const { list } = mountHand();
    const sheet = document.createElement('div');
    sheet.setAttribute('role', 'dialog');
    const close = document.createElement('button');
    sheet.append(close);
    document.body.append(sheet);
    close.focus();
    focusHandStart(list);
    expect(document.activeElement).toBe(close);
  });

  it('손패 목록이 없으면 아무것도 하지 않는다', () => {
    expect(() => focusHandStart(null)).not.toThrow();
  });
});
