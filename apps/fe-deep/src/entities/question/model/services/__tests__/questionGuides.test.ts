import {
  findQuestionGuide,
  groupGuidesByCategory,
  listQuestionGuides,
  relatedQuestionGuides,
} from '@entities/question/model/services/questionGuides';
import type { Category, Question, QuestionContent } from '@entities/question/model/types/types';
import assert from 'node:assert/strict';
import test from 'node:test';

const category = (id: string, slug: string): Category => ({
  id,
  slug,
  title: slug,
  order_num: 1,
  icon: '',
  description: '',
  question_count: 0,
});

const question = (id: string, categoryId: string, orderNum: number, guideSlug?: string): Question => ({
  id,
  category_id: categoryId,
  question: `질문 ${id}`,
  answer: `답변 ${id}`,
  sub_category: '',
  difficulty: 'easy',
  order_num: orderNum,
  tags: [],
  show_in_daily: true,
  show_in_flashcard: true,
  follow_ups: [],
  ...(guideSlug && { guide: { slug: guideSlug, title: `가이드 ${guideSlug}`, description: '' } }),
});

const CONTENT: QuestionContent = {
  categories: [category('cat-1', 'javascript'), category('cat-2', 'react')],
  questions: [
    question('q-4', 'cat-2', 1, 'react-hooks'),
    question('q-2', 'cat-1', 2, 'js-this'),
    question('q-1', 'cat-1', 1, 'js-closure'),
    question('q-3', 'cat-1', 3),
    question('q-5', 'cat-1', 4, 'js-scope'),
  ],
};

const slugs = (entries: { guide: { slug: string } }[]) => entries.map(({ guide }) => guide.slug);

test('guides are listed by category order then question order, skipping questions without one', () => {
  assert.deepEqual(slugs(listQuestionGuides(CONTENT)), ['js-closure', 'js-this', 'js-scope', 'react-hooks']);
});

test('guides group under their category', () => {
  const groups = groupGuidesByCategory(listQuestionGuides(CONTENT));
  assert.deepEqual(
    groups.map(({ category: { slug }, guides }) => [slug, slugs(guides)]),
    [
      ['javascript', ['js-closure', 'js-this', 'js-scope']],
      ['react', ['react-hooks']],
    ],
  );
});

test('a guide is found by slug with its question and category', () => {
  const entry = findQuestionGuide(CONTENT, 'js-this');
  assert.equal(entry?.question.id, 'q-2');
  assert.equal(entry?.category.slug, 'javascript');
  assert.equal(findQuestionGuide(CONTENT, 'missing'), undefined);
});

test('related guides follow the current one within its category and wrap around', () => {
  const current = findQuestionGuide(CONTENT, 'js-this');
  assert.ok(current);
  assert.deepEqual(slugs(relatedQuestionGuides(CONTENT, current, 1)), ['js-scope']);
  assert.deepEqual(slugs(relatedQuestionGuides(CONTENT, current, 5)), ['js-scope', 'js-closure']);
});
