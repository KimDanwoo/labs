import type { BoardViz } from '@entities/question';
import {
  changedItemIds,
  placeBoardItems,
  placeTexts,
  type PlacedColumns,
  type PlacedVizItem,
} from '@features/learn-content/lib/vizItems';
import assert from 'node:assert/strict';
import test from 'node:test';

const item = (text: string) => ({ text, mark: null });

const EVENT_LOOP: BoardViz = {
  type: 'board',
  code: null,
  columns: [
    { id: 'stack', title: '콜 스택' },
    { id: 'queue', title: '태스크 큐' },
  ],
  frames: [
    { caption: '대기', line: null, columns: { stack: [item('main()')], queue: [item('콜백')] } },
    { caption: '이동', line: null, columns: { stack: [item('콜백')], queue: [] } },
    { caption: '끝', line: null, columns: { stack: [], queue: [] } },
  ],
};

const STACK_AND_QUEUE: BoardViz = {
  type: 'board',
  code: null,
  columns: [
    { id: 'stack', title: '스택' },
    { id: 'queue', title: '큐' },
  ],
  frames: [
    { caption: '둘 다 넣기', line: null, columns: { stack: [item('1'), item('2')], queue: [item('1'), item('2')] } },
    { caption: '하나씩 빼기', line: null, columns: { stack: [item('1')], queue: [item('2')] } },
  ],
};

function column(placed: PlacedColumns[], frameIndex: number, columnId: string): PlacedVizItem[] {
  const items = placed[frameIndex]?.[columnId];
  assert.ok(items, `${frameIndex}번 프레임에 ${columnId} 칸이 있어야 한다`);
  return items;
}

function idAt(placed: PlacedColumns[], frameIndex: number, columnId: string, itemIndex: number): string {
  const found = column(placed, frameIndex, columnId)[itemIndex];
  assert.ok(found, `${columnId}[${itemIndex}] 항목이 있어야 한다`);
  return found.id;
}

test('an item that leaves one column and lands in another keeps its id', () => {
  const placed = placeBoardItems(EVENT_LOOP);
  assert.equal(idAt(placed, 1, 'stack', 0), idAt(placed, 0, 'queue', 0));
  assert.notEqual(idAt(placed, 1, 'stack', 0), idAt(placed, 0, 'stack', 0));
});

test('the same text living in two columns stays in its own column and never swaps', () => {
  const placed = placeBoardItems(STACK_AND_QUEUE);
  assert.notEqual(idAt(placed, 0, 'stack', 0), idAt(placed, 0, 'queue', 0));
  assert.equal(idAt(placed, 1, 'stack', 0), idAt(placed, 0, 'stack', 0));
  assert.equal(idAt(placed, 1, 'queue', 0), idAt(placed, 0, 'queue', 1));
});

test('items that are new, moved in, or newly marked count as changed, but clearing a mark does not', () => {
  const placed = placeBoardItems(EVENT_LOOP);
  const movedIn = changedItemIds(column(placed, 1, 'stack'), column(placed, 0, 'stack'));
  assert.deepEqual([...movedIn], [idAt(placed, 1, 'stack', 0)]);
  assert.equal(changedItemIds(column(placed, 0, 'queue'), undefined).size, 0);
  const marked = column(placed, 0, 'queue').map((placedItem) => ({ ...placedItem, mark: 'hot' as const }));
  assert.equal(changedItemIds(marked, column(placed, 0, 'queue')).size, 1);
  assert.equal(changedItemIds(column(placed, 0, 'queue'), marked).size, 0);
});

test('plain texts get ids scoped to their side', () => {
  assert.deepEqual(placeTexts(['Origin'], 'left'), [{ text: 'Origin', mark: null, id: 'left:Origin' }]);
});
