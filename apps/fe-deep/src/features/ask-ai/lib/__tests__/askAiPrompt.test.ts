import type { Question } from '@entities/question';
import { buildAskAiSystemPrompt, formatAskAiTranscript } from '@features/ask-ai/lib/askAiPrompt';
import assert from 'node:assert/strict';
import test from 'node:test';

const QUESTION: Question = {
  id: 'q-1',
  category_id: 'js',
  question: '클로저란?',
  answer: '함수가 선언될 때의 렉시컬 환경을 기억하는 것',
  sub_category: '',
  difficulty: 'easy',
  order_num: 1,
  tags: [],
  show_in_daily: true,
  show_in_flashcard: true,
  follow_ups: [],
};

test('hint mode tells the tutor not to hand over the model answer', () => {
  const hint = buildAskAiSystemPrompt(QUESTION, undefined, 'hint');
  const explain = buildAskAiSystemPrompt(QUESTION, undefined, 'explain');
  assert.match(hint, /정답을 그대로 말하지 말고/);
  assert.doesNotMatch(explain, /정답을 그대로 말하지 말고/);
});

test('a card without learn content still sends its question and model answer', () => {
  const prompt = buildAskAiSystemPrompt(QUESTION, undefined, 'explain');
  assert.match(prompt, /질문: 클로저란\?/);
  assert.match(prompt, /모범 답안:\n함수가 선언될 때/);
  assert.doesNotMatch(prompt, /핵심 요약/);
});

test('the transcript labels each speaker and asks for the last question', () => {
  const transcript = formatAskAiTranscript([{ role: 'learner', text: '왜 기억해요?' }]);
  assert.match(transcript, /나: 왜 기억해요\?/);
  assert.match(transcript, /마지막 질문에 답해 줘/);
});
