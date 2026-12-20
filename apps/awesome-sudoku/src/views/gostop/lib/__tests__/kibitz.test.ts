import { COMPANIONS, KIBITZ_DRAW_GAP, KIBITZ_KIND, KIBITZ_LINES, KIBITZ_PER_GAME } from '@views/gostop/config/kibitz';
import { MOOD, REACTION } from '@views/gostop/config/rival';
import { RIVAL_ID } from '@views/gostop/config/story';
import {
  companionsLabelOf,
  companionsOf,
  freshTally,
  kibitzOf,
  quietTalk,
  talkAfterCue,
  tallyAfter,
  tallyFor,
} from '@views/gostop/lib/kibitz';
import type { GameState } from '@views/gostop/model/types/gostop';
import type { BubbleCue } from '@views/gostop/model/types/rival';
import { describe, expect, it } from 'vitest';

const { CHICK, RACCOON, FOX, BEAR } = RIVAL_ID;
const MAX_KIBITZ_LENGTH = 14;
const DECK = 20;

describe('뒤에 앉은 동료', () => {
  it('이긴 상대가 이긴 순서대로 앉고, 호 사장은 앉지 않으며, 자유 대전에는 아무도 없다', () => {
    expect(companionsOf(0)).toEqual([]);
    expect(companionsOf(2)).toEqual([CHICK, RACCOON]);
    expect(companionsOf(5)).toEqual([CHICK, RACCOON, FOX, BEAR]);
    expect(companionsOf(null)).toEqual([]);
  });

  it('스크린리더 이름은 "내 편: 이름, 이름"', () => {
    expect(companionsLabelOf([CHICK, RACCOON])).toBe('내 편: 병아리 인턴, 너구리 기획자');
  });

  it('모든 동료 × 모든 훈수 종류에 14자 이하 대사가 있다', () => {
    COMPANIONS.forEach((companion) =>
      Object.values(KIBITZ_KIND).forEach((kind) => {
        const lines = KIBITZ_LINES[companion][kind];
        expect(lines.length).toBeGreaterThan(0);
        lines.forEach((line) => expect(line.length).toBeLessThanOrEqual(MAX_KIBITZ_LENGTH));
      }),
    );
  });
});

describe('훈수 고르기', () => {
  const companions = [CHICK, RACCOON] as const;
  const at = (reaction: (typeof REACTION)[keyof typeof REACTION], deck = DECK, tally = freshTally('g1')) =>
    kibitzOf({ companions, reaction, deck, tally });

  it('내 좋은 일·고·나쁜 일(내 뻑, 상대의 고)에만 훈수하고 표정을 붙인다', () => {
    expect(at(REACTION.MY_EVENT)?.mood).toBe(MOOD.HAPPY);
    expect(at(REACTION.MY_BONUS)?.mood).toBe(MOOD.HAPPY);
    expect(at(REACTION.MY_GO)?.mood).toBe(MOOD.GLOAT);
    expect(at(REACTION.MY_BLUNDER)?.mood).toBe(MOOD.SHOCKED);
    expect(at(REACTION.RIVAL_GO)?.mood).toBe(MOOD.SHOCKED);
    expect(at(REACTION.RIVAL_EVENT)).toBeNull();
    expect(at(REACTION.RIVAL_WON)).toBeNull();
    expect(at(REACTION.QUIET)).toBeNull();
  });

  it('말하는 동료의 대사표에서 고른다', () => {
    const said = at(REACTION.MY_GO);
    expect(said && KIBITZ_LINES[said.speaker][KIBITZ_KIND.GO]).toContain(said?.line);
  });

  it('동료가 없으면 훈수도 없다', () => {
    expect(kibitzOf({ companions: [], reaction: REACTION.MY_EVENT, deck: DECK, tally: freshTally('g1') })).toBeNull();
  });

  it('한 판에 최대 3번, 직전 훈수와 더미가 4장 이상 줄어든 뒤에만', () => {
    const once = tallyAfter(freshTally('g1'), DECK);
    expect(at(REACTION.MY_EVENT, DECK - KIBITZ_DRAW_GAP + 1, once)).toBeNull();
    expect(at(REACTION.MY_EVENT, DECK - KIBITZ_DRAW_GAP, once)).not.toBeNull();
    const spent = { gameId: 'g1', count: KIBITZ_PER_GAME, lastDeck: DECK };
    expect(at(REACTION.MY_EVENT, 0, spent)).toBeNull();
  });

  it('새 판이 되면 횟수를 다시 센다', () => {
    const spent = { gameId: 'g1', count: KIBITZ_PER_GAME, lastDeck: DECK };
    expect(tallyFor(spent, 'g1')).toBe(spent);
    expect(tallyFor(spent, 'g2')).toEqual(freshTally('g2'));
  });
});

describe('상대 말풍선과 훈수 나누기', () => {
  const cueOf = (reaction: BubbleCue['reaction'], line: string): BubbleCue => ({
    game: {} as GameState,
    reaction,
    mood: MOOD.SHOCKED,
    line,
  });
  const seat = { companions: [CHICK], deck: DECK, gameId: 'g1' };

  it('훈수가 뜨는 큐에서는 상대 말풍선이 뜨지 않는다', () => {
    const talk = talkAfterCue(quietTalk('g1'), cueOf(REACTION.MY_EVENT, '앗!'), seat);
    expect(talk.kibitz?.speaker).toBe(CHICK);
    expect(talk.bubble).toBeNull();
    expect(talk.tally.count).toBe(1);
  });

  it('훈수가 쉬는 큐에서는 상대 말풍선이 뜨고, 같은 대사는 겹쳐 띄우지 않는다', () => {
    const recent = { ...quietTalk('g1'), tally: tallyAfter(freshTally('g1'), DECK) };
    const talk = talkAfterCue(recent, cueOf(REACTION.MY_EVENT, '앗!'), seat);
    expect(talk.kibitz).toBeNull();
    expect(talk.bubble?.line).toBe('앗!');
    expect(talkAfterCue(talk, cueOf(REACTION.MY_EVENT, '앗!'), seat).bubble).toBe(talk.bubble);
  });

  it('한쪽이 뜨면 앞서 떠 있던 다른 쪽은 내려서 둘이 동시에 떠 있지 않는다', () => {
    const rivalSpoke = talkAfterCue(
      { ...quietTalk('g1'), tally: tallyAfter(freshTally('g1'), DECK) },
      cueOf(REACTION.RIVAL_EVENT, '봤지?'),
      seat,
    );
    const kibitzed = talkAfterCue(rivalSpoke, cueOf(REACTION.MY_EVENT, '앗!'), { ...seat, deck: 0 });
    expect(rivalSpoke.bubble?.line).toBe('봤지?');
    expect(kibitzed.kibitz).not.toBeNull();
    expect(kibitzed.bubble).toBeNull();
    const rivalAgain = talkAfterCue(kibitzed, cueOf(REACTION.RIVAL_EVENT, '이번엔 내 차례'), seat);
    expect(rivalAgain.bubble?.line).toBe('이번엔 내 차례');
    expect(rivalAgain.kibitz).toBeNull();
  });

  it('동료가 없으면(자유 대전) 지금처럼 상대 말풍선만', () => {
    const talk = talkAfterCue(quietTalk('g1'), cueOf(REACTION.MY_GO, '고?!'), { ...seat, companions: [] });
    expect(talk.kibitz).toBeNull();
    expect(talk.bubble?.line).toBe('고?!');
  });
});
