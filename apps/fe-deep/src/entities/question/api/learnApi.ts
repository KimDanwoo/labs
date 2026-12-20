import { isLearnContentFor, isLearnQuestionIds } from '@entities/question/lib/learnResponse';
import type { LearnContent } from '@entities/question/model/types/learn';

const LEARN_INDEX_PATH = '/api/learn';

async function requestJson(path: string, what: string): Promise<unknown> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${what}을 불러오지 못했습니다 (${response.status}).`);
  return response.json();
}

export async function getLearnQuestionIds(): Promise<string[]> {
  const data = await requestJson(LEARN_INDEX_PATH, '배우기 목록');
  if (!isLearnQuestionIds(data)) throw new Error('배우기 목록 형식이 올바르지 않습니다.');
  return data.question_ids;
}

export async function getLearnContent(questionId: string): Promise<LearnContent> {
  const data = await requestJson(`${LEARN_INDEX_PATH}/${encodeURIComponent(questionId)}`, '배우기 내용');
  if (!isLearnContentFor(data, questionId)) throw new Error('배우기 내용 형식이 올바르지 않습니다.');
  return data;
}
