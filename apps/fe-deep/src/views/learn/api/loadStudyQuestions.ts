import { getCustomSets } from '@entities/custom-set';
import { filterStudyTargets } from '@entities/progress';
import {
  getAllQuestions,
  getQuestionsByCategorySlug,
  getQuestionsByIds,
  type Category,
  type Question,
} from '@entities/question';
import { shuffleArray } from '@shared/lib/shuffle';
import { selectedCustomSetId } from '@views/learn/lib/selectedCustomSetId';
import { ALL_CATEGORIES, STUDY_ORDER, STUDY_SCOPE, type StudySettings } from '@views/learn/model/constants/study';

async function loadCustomSetQuestions(customSetId: string | null): Promise<Question[]> {
  const sets = getCustomSets();
  const set = sets.find((item) => item.id === selectedCustomSetId(sets, customSetId));
  return set ? getQuestionsByIds(set.question_ids) : [];
}

async function loadFilteredQuestions({ categorySlug, scope, difficulties }: StudySettings): Promise<Question[]> {
  const loaded =
    categorySlug === ALL_CATEGORIES ? await getAllQuestions() : await getQuestionsByCategorySlug(categorySlug);
  const matchingDifficulty =
    difficulties.length > 0 ? loaded.filter((question) => difficulties.includes(question.difficulty)) : loaded;
  return scope === STUDY_SCOPE.unknown ? filterStudyTargets(matchingDifficulty) : matchingDifficulty;
}

export async function loadStudyQuestions(settings: StudySettings, categories: Category[]): Promise<Question[]> {
  const matching =
    settings.scope === STUDY_SCOPE.custom
      ? await loadCustomSetQuestions(settings.customSetId)
      : await loadFilteredQuestions(settings);

  if (settings.order === STUDY_ORDER.random) return shuffleArray(matching);

  const categoryOrder = new Map(categories.map((category) => [category.id, category.order_num]));
  return [...matching].sort(
    (a, b) =>
      (categoryOrder.get(a.category_id) ?? 0) - (categoryOrder.get(b.category_id) ?? 0) || a.order_num - b.order_num,
  );
}
