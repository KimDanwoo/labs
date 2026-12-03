import type { Category, Question, QuestionContent, QuestionGuide } from '@entities/question/model/types/types';

export interface GuideEntry {
  guide: QuestionGuide;
  question: Question;
  category: Category;
}

export interface GuideCategoryGroup {
  category: Category;
  guides: GuideEntry[];
}

export function listQuestionGuides(content: QuestionContent): GuideEntry[] {
  return content.categories.flatMap((category) =>
    content.questions
      .filter((question) => question.category_id === category.id)
      .sort((a, b) => a.order_num - b.order_num)
      .flatMap((question) => (question.guide ? [{ guide: question.guide, question, category }] : [])),
  );
}

export function groupGuidesByCategory(entries: GuideEntry[]): GuideCategoryGroup[] {
  const groups = new Map<string, GuideCategoryGroup>();
  for (const entry of entries) {
    const group = groups.get(entry.category.id) ?? { category: entry.category, guides: [] };
    group.guides.push(entry);
    groups.set(entry.category.id, group);
  }
  return [...groups.values()];
}

export function findQuestionGuide(content: QuestionContent, slug: string): GuideEntry | undefined {
  return listQuestionGuides(content).find(({ guide }) => guide.slug === slug);
}

export function relatedQuestionGuides(content: QuestionContent, current: GuideEntry, limit: number): GuideEntry[] {
  const siblings = listQuestionGuides(content).filter(({ category }) => category.id === current.category.id);
  const index = siblings.findIndex(({ guide }) => guide.slug === current.guide.slug);
  const following = [...siblings.slice(index + 1), ...siblings.slice(0, index)];
  return following.slice(0, limit);
}
