import { filterStudyTargets } from '@entities/progress';
import { getAllQuestions, getQuestionsByCategorySlug, type Category, type Question } from '@entities/question';
import { shuffleArray } from '@shared/lib/shuffle';
import { ALL_CATEGORIES, STUDY_ORDER, STUDY_SCOPE, type StudySettings } from '@views/learn/model/constants/study';

export async function loadStudyQuestions(
  { categorySlug, scope, order, difficulties }: StudySettings,
  categories: Category[],
): Promise<Question[]> {
  const loaded =
    categorySlug === ALL_CATEGORIES ? await getAllQuestions() : await getQuestionsByCategorySlug(categorySlug);
  const matchingDifficulty =
    difficulties.length > 0 ? loaded.filter((question) => difficulties.includes(question.difficulty)) : loaded;
  const matching = scope === STUDY_SCOPE.unknown ? filterStudyTargets(matchingDifficulty) : matchingDifficulty;

  if (order === STUDY_ORDER.random) return shuffleArray(matching);

  const categoryOrder = new Map(categories.map((category) => [category.id, category.order_num]));
  return [...matching].sort(
    (a, b) =>
      (categoryOrder.get(a.category_id) ?? 0) - (categoryOrder.get(b.category_id) ?? 0) || a.order_num - b.order_num,
  );
}
