import type { Category, Question } from '@entities/question';

export interface QuestionGroup {
  category: Category;
  questions: Question[];
}

function matchesQuery(question: Question, lowerQuery: string): boolean {
  if (question.question.toLowerCase().includes(lowerQuery)) return true;
  return question.tags.some((tag) => tag.toLowerCase().includes(lowerQuery));
}

export function groupQuestions(categories: Category[], questions: Question[], query: string): QuestionGroup[] {
  const lowerQuery = query.trim().toLowerCase();
  const matching = lowerQuery ? questions.filter((question) => matchesQuery(question, lowerQuery)) : questions;
  return categories
    .map((category) => ({
      category,
      questions: matching.filter((question) => question.category_id === category.id),
    }))
    .filter((group) => group.questions.length > 0);
}

export function orderByContent(ids: string[], questions: Question[]): string[] {
  const wanted = new Set(ids);
  return questions.filter((question) => wanted.has(question.id)).map((question) => question.id);
}
