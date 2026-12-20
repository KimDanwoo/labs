import { parseLearnContent } from '@entities/question/model/server/parseLearnContent';
import assert from 'node:assert/strict';
import test from 'node:test';

const META = { source: 'network/008.learn.yml', questionId: 'q-148' };

const BASE = `guess: 왜 세 번일까요?
summary: 한 줄 요약
why: 왜 필요한가
steps:
  - title: SYN
    description: 시작 번호를 알려요
analogy: 전화 통화
myths:
  - wrong: 두 번이면 충분하다
    right: 서버는 도착을 확인하지 못해요
checks:
  - type: order
    prompt: 순서대로
    items: [SYN, SYN-ACK, ACK]
  - type: ox
    text: SYN-ACK은 서버가 보낸다
    answer: true
    why: 서버의 확인과 번호를 함께 보내요
sources:
  - https://www.rfc-editor.org/rfc/rfc9293
`;

function withViz(viz: string): string {
  return `${BASE}viz:\n${viz}`;
}

const SEQUENCE = `  type: sequence
  actors: [클라이언트, 서버]
  messages:
    - { direction: right, label: SYN, detail: x }
    - { direction: left, label: SYN-ACK, detail: y }
  frames:
    - message_count: 0
      caption: 시작
    - message_count: 1
      caption: 하나
      facts: [[x], []]
    - message_count: 2
      caption: 둘
`;

const BOARD = `  type: board
  code: ['console.log("A");', '', 'console.log("B");']
  columns:
    - { id: stack, title: 콜 스택 }
    - { id: out, title: 콘솔 }
  frames:
    - caption: 첫 줄
      line: 0
      columns: { stack: [A], out: [{ text: A, mark: new }] }
    - caption: 스택만 비움
      columns: { stack: [] }
`;

const TIMELINE = `  type: timeline
  note: 예시 길이
  rows:
    - name: SSR
      milestones: { visible_at: 40, interactive_at: 75 }
      segments:
        - { label: 서버, start: 0, end: 40, kind: server }
    - name: 네트워크
      segments:
        - { label: 대기, start: 40, end: 82, kind: net }
  frames:
    - { at: 0, caption: 시작 }
    - { at: 40, caption: 보임 }
`;

test('a learn file becomes learn content keyed to its question, without viz when omitted', () => {
  const learn = parseLearnContent(BASE, META);
  assert.equal(learn.question_id, 'q-148');
  assert.deepEqual(learn.steps, [{ title: 'SYN', description: '시작 번호를 알려요' }]);
  assert.deepEqual(learn.checks[0], { type: 'order', prompt: '순서대로', items: ['SYN', 'SYN-ACK', 'ACK'] });
  assert.deepEqual(learn.checks[1], {
    type: 'ox',
    text: 'SYN-ACK은 서버가 보낸다',
    answer: true,
    why: '서버의 확인과 번호를 함께 보내요',
  });
  assert.deepEqual(learn.sources, ['https://www.rfc-editor.org/rfc/rfc9293']);
  assert.equal(learn.viz, null);
});

test('flow viz keeps its steps in order', () => {
  const learn = parseLearnContent(
    withViz('  type: flow\n  steps:\n    - { label: DNS, caption: IP 찾기 }\n    - { label: TCP, caption: 연결 }\n'),
    META,
  );
  assert.deepEqual(learn.viz, {
    type: 'flow',
    steps: [
      { label: 'DNS', caption: 'IP 찾기', skip: false },
      { label: 'TCP', caption: '연결', skip: false },
    ],
  });
});

test('flow steps marked skip stay in order and read as skipped', () => {
  const learn = parseLearnContent(
    withViz(
      '  type: flow\n  steps:\n    - { label: Style, caption: 스타일 계산 }\n    - { label: Layout, caption: 건너뛰어요, skip: true }\n    - { label: Composite, caption: 합성, skip: false }\n',
    ),
    META,
  );
  assert.deepEqual(learn.viz, {
    type: 'flow',
    steps: [
      { label: 'Style', caption: '스타일 계산', skip: false },
      { label: 'Layout', caption: '건너뛰어요', skip: true },
      { label: 'Composite', caption: '합성', skip: false },
    ],
  });
});

test('sequence frames start with empty facts and carry facts forward until replaced', () => {
  const viz = parseLearnContent(withViz(SEQUENCE), META).viz;
  assert.equal(viz?.type, 'sequence');
  if (viz?.type !== 'sequence') return;
  assert.equal(viz.fact_labels, null);
  assert.deepEqual(
    viz.frames.map((frame) => frame.facts),
    [
      [[], []],
      [['x'], []],
      [['x'], []],
    ],
  );
  assert.deepEqual(
    viz.frames.map((frame) => frame.message_count),
    [0, 1, 2],
  );
});

test('board frames carry omitted columns forward, clear with [], and drop the line highlight when omitted', () => {
  const viz = parseLearnContent(withViz(BOARD), META).viz;
  assert.equal(viz?.type, 'board');
  if (viz?.type !== 'board') return;
  assert.deepEqual(viz.code, ['console.log("A");', '', 'console.log("B");']);
  assert.deepEqual(viz.frames[0], {
    caption: '첫 줄',
    line: 0,
    columns: { stack: [{ text: 'A', mark: null }], out: [{ text: 'A', mark: 'new' }] },
  });
  assert.deepEqual(viz.frames[1], {
    caption: '스택만 비움',
    line: null,
    columns: { stack: [], out: [{ text: 'A', mark: 'new' }] },
  });
});

test('timeline rows keep milestones only when given', () => {
  const viz = parseLearnContent(withViz(TIMELINE), META).viz;
  assert.equal(viz?.type, 'timeline');
  if (viz?.type !== 'timeline') return;
  assert.deepEqual(
    viz.rows.map((row) => row.milestones),
    [{ visible_at: 40, interactive_at: 75 }, null],
  );
});

test('broken learn files fail with the file path and the field location', () => {
  const broken: Array<[string, RegExp]> = [
    [`${BASE}extra: 1\n`, /알 수 없는 키 extra/],
    [BASE.replace('summary: 한 줄 요약\n', ''), /필수 키 summary/],
    [BASE.replace('why: 왜 필요한가', "why: '   '"), /network\/008\.learn\.yml why/],
    [BASE.replace('[SYN, SYN-ACK, ACK]', '[SYN, SYN]'), /checks\[0\]\.items.*중복/],
    [BASE.replace('[SYN, SYN-ACK, ACK]', '[SYN]'), /checks\[0\]\.items.*2개 이상/],
    [BASE.replace('answer: true', 'answer: yes please'), /checks\[1\]\.answer/],
    [BASE.replace('https://www.rfc', 'http://www.rfc'), /sources\[0\].*https/],
    [BASE.replace('https://www.rfc', 'https://user:pw@www.rfc'), /sources\[0\].*비밀번호/],
    [BASE.replace(/sources:\n.*\n/, 'sources: []\n'), /sources.*1개 이상/],
    [`${BASE}viz: null\n`, /viz: 객체여야/],
    [withViz('  type: chart\n'), /viz\.type/],
    [withViz(SEQUENCE.replace('message_count: 2', 'message_count: 3')), /viz\.frames\[2\]\.message_count/],
    [withViz(SEQUENCE.replace('[클라이언트, 서버]', '[클라이언트]')), /viz\.actors.*2개 이상/],
    [withViz(BOARD.replace('{ stack: [] }', '{ heap: [] }')), /viz\.frames\[1\]\.columns.*알 수 없는 키 heap/],
    [withViz(BOARD.replace(/ {2}code: .*\n/, '')), /viz\.frames\[0\]\.line.*code가 없으면/],
    [withViz(BOARD.replace('line: 0', 'line: 3')), /viz\.frames\[0\]\.line/],
    [withViz(TIMELINE.replace('end: 82', 'end: 120')), /viz\.rows\[1\]\.segments\[0\]\.end/],
    [withViz(TIMELINE.replace('{ at: 40,', '{ at: -5,')), /viz\.frames\[1\]\.at/],
    [withViz(TIMELINE.replace('{ at: 0, caption: 시작 }', '{ at: 50, caption: 시작 }')), /viz\.frames\[1\].*앞 프레임/],
    [withViz(TIMELINE.replace('interactive_at: 75', 'interactive_at: 10')), /milestones.*앞설 수 없다/],
    [
      withViz('  type: flow\n  steps:\n    - { label: Layout, caption: 건너뛰어요, skip: yes please }\n'),
      /viz\.steps\[0\]\.skip.*true 또는 false/,
    ],
    ['guess: [unclosed\n', /network\/008\.learn\.yml: YAML 문법 오류/],
  ];
  for (const [raw, message] of broken) {
    assert.throws(
      () => parseLearnContent(raw, META),
      (error: unknown) => {
        const text = error instanceof Error ? error.message : '';
        return text.startsWith('network/008.learn.yml') && message.test(text);
      },
      `${message} 에러가 나와야 한다`,
    );
  }
});
