import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { CARDS, DECK_SIZE, RIBBON } from '@views/gostop/config/cards';
import { cardArtOf, HWATU_ART_SOURCES, monthTagCornerOf, ribbonTagOf } from '@views/gostop/lib/cardArt';
import { describe, expect, it } from 'vitest';

const PUBLIC_DIR = join(process.cwd(), 'public');
const NAMED_RIBBON_COUNT = 9;

const artKey = (id: number): string => {
  const { src, isMirrored } = cardArtOf(id);
  return `${src}:${isMirrored}`;
};

describe('화투 그림', () => {
  it('48장 모두 그림 경로가 있고 서로 다르게 보인다', () => {
    const keys = CARDS.map((card) => artKey(card.id));
    expect(keys).toHaveLength(DECK_SIZE);
    expect(new Set(keys).size).toBe(DECK_SIZE);
  });

  it('쓰는 그림 파일이 모두 실제로 있다', () => {
    for (const src of HWATU_ART_SOURCES) expect(existsSync(join(PUBLIC_DIR, src)), src).toBe(true);
  });

  it('제 그림이 있는 패는 그대로, 일반 피는 달 그림을 쓰고 둘째 장을 뒤집는다', () => {
    expect(cardArtOf(0)).toEqual({ src: '/hwatu/card-00.webp', isMirrored: false });
    expect(cardArtOf(2)).toEqual({ src: '/hwatu/month-01.webp', isMirrored: false });
    expect(cardArtOf(3)).toEqual({ src: '/hwatu/month-01.webp', isMirrored: true });
    expect(cardArtOf(31)).toEqual({ src: '/hwatu/card-30.webp', isMirrored: true });
    expect(cardArtOf(47)).toEqual({ src: '/hwatu/card-47.webp', isMirrored: false });
  });

  it('8월·12월 달 그림은 더 쓰지 않는다', () => {
    expect(HWATU_ART_SOURCES).not.toContain('/hwatu/month-08.webp');
    expect(HWATU_ART_SOURCES).not.toContain('/hwatu/month-12.webp');
  });
});

describe('그림 위 표시', () => {
  it('홍단·청단·초단 띠에만 글자를 얹는다', () => {
    expect(ribbonTagOf(1)?.text).toBe('홍단');
    expect(ribbonTagOf(21)?.text).toBe('청단');
    expect(ribbonTagOf(13)?.text).toBe('초단');
    expect(ribbonTagOf(46)).toBeNull();
    expect(ribbonTagOf(0)).toBeNull();
  });

  it('이름 있는 띠 9장이 모두 글자 자리를 가진다', () => {
    const named = CARDS.filter((card) => card.ribbon !== null && card.ribbon !== RIBBON.PLAIN);
    expect(named).toHaveLength(NAMED_RIBBON_COUNT);
    for (const card of named) expect(ribbonTagOf(card.id), String(card.id)).not.toBeNull();
  });

  it('달 숫자는 새를 가리지 않는 모서리에 둔다', () => {
    expect(monthTagCornerOf(29)).toBe('bottomLeft');
    expect(monthTagCornerOf(2)).toBe('topLeft');
  });
});
