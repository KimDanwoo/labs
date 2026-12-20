import type { Category, Question } from '@entities/question';
import { groupQuestions, orderByContent } from '@views/custom-set/lib/groupQuestions';
import assert from 'node:assert/strict';
import test from 'node:test';

const category = (id: string, title: string): Category => ({
  id,
  slug: id,
  title,
  order_num: 1,
  icon: '',
  description: '',
  question_count: 0,
});

const question = (id: string, categoryId: string, text: string, tags: string[] = []): Question => ({
  id,
  category_id: categoryId,
  question: text,
  answer: '',
  sub_category: '',
  difficulty: 'easy',
  order_num: 1,
  tags,
  show_in_daily: true,
  show_in_flashcard: true,
  follow_ups: [],
});

const CATEGORIES = [category('net', '네트워크'), category('react', 'React'), category('css', 'CSS')];
const QUESTIONS = [
  question('q-1', 'net', 'TCP 3-way handshake란?', ['tcp']),
  question('q-2', 'net', 'HTTP 캐싱 전략', ['cache']),
  question('q-3', 'react', '렌더와 커밋의 차이', ['rendering']),
];

test('without a query every category with questions is listed in category order, empty ones are left out', () => {
  const groups = groupQuestions(CATEGORIES, QUESTIONS, '');
  assert.deepEqual(
    groups.map((group) => [group.category.id, group.questions.map((item) => item.id)]),
    [
      ['net', ['q-1', 'q-2']],
      ['react', ['q-3']],
    ],
  );
});

test('a query matches question text or tags without case sensitivity', () => {
  assert.deepEqual(
    groupQuestions(CATEGORIES, QUESTIONS, 'tcp').flatMap((group) => group.questions.map((item) => item.id)),
    ['q-1'],
  );
  assert.deepEqual(
    groupQuestions(CATEGORIES, QUESTIONS, ' CACHE ').flatMap((group) => group.questions.map((item) => item.id)),
    ['q-2'],
  );
  assert.deepEqual(groupQuestions(CATEGORIES, QUESTIONS, '없는 검색어'), []);
});

test('selected ids are saved in content order no matter the order they were picked', () => {
  assert.deepEqual(orderByContent(['q-3', 'q-1', 'q-9'], QUESTIONS), ['q-1', 'q-3']);
});
