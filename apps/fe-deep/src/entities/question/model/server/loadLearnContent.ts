import { fail } from '@entities/question/model/server/contentReader';
import { loadQuestionContent, QUESTIONS_DIR } from '@entities/question/model/server/loadQuestionContent';
import { parseLearnContent } from '@entities/question/model/server/parseLearnContent';
import { parseQuestionFile } from '@entities/question/model/server/parseQuestionContent';
import type { LearnContent } from '@entities/question/model/types/learn';
import type { Category } from '@entities/question/model/types/types';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { cache } from 'react';

const LEARN_SUFFIX = '.learn.yml';
const LEARN_FILE = /^(\d+)\.learn\.yml$/;

async function readQuestionId(category: Category, fileNumber: string): Promise<string> {
  const file = `${fileNumber}.md`;
  const raw = await readFile(path.join(QUESTIONS_DIR, category.slug, file), 'utf8');
  return parseQuestionFile(raw, {
    source: `${category.slug}/${file}`,
    categoryId: category.id,
    orderNum: Number(fileNumber),
  }).id;
}

async function readLearnFile(category: Category, file: string, siblings: string[]): Promise<LearnContent> {
  const source = `${category.slug}/${file}`;
  const fileNumber =
    LEARN_FILE.exec(file)?.[1] ?? fail(source, '파일 이름은 짝이 되는 질문 번호여야 한다(예: 008.learn.yml).');
  if (!siblings.includes(`${fileNumber}.md`)) fail(source, `짝이 되는 ${fileNumber}.md가 없다.`);
  const raw = await readFile(path.join(QUESTIONS_DIR, category.slug, file), 'utf8');
  return parseLearnContent(raw, { source, questionId: await readQuestionId(category, fileNumber) });
}

async function readCategoryLearn(category: Category): Promise<LearnContent[]> {
  const files = await readdir(path.join(QUESTIONS_DIR, category.slug));
  return Promise.all(
    files.filter((file) => file.endsWith(LEARN_SUFFIX)).map((file) => readLearnFile(category, file, files)),
  );
}

export const loadLearnContent = cache(async (): Promise<Partial<Record<string, LearnContent>>> => {
  const { categories } = await loadQuestionContent();
  const learnByCategory = await Promise.all(categories.map(readCategoryLearn));
  return Object.fromEntries(learnByCategory.flat().map((learn) => [learn.question_id, learn]));
});
