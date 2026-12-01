import { getQuestionRecord, recordReview } from '@entities/progress';
import { isBookmarked, toggleBookmark } from '@features/bookmark';

type QuestionActionState = {
  isBookmarked: boolean;
  isKnown: boolean;
};

const cache = new Map<string, QuestionActionState>();
const listeners = new Map<string, Set<() => void>>();

export const SERVER_SNAPSHOT: QuestionActionState = { isBookmarked: false, isKnown: false };

function getState(questionId: string): QuestionActionState {
  const cached = cache.get(questionId);
  if (cached) return cached;
  const initial: QuestionActionState = {
    isBookmarked: isBookmarked(questionId),
    isKnown: getQuestionRecord(questionId)?.is_known ?? false,
  };
  cache.set(questionId, initial);
  return initial;
}

function emit(questionId: string) {
  listeners.get(questionId)?.forEach((listener) => listener());
}

function refreshFromOtherTab() {
  cache.clear();
  listeners.forEach((_, questionId) => emit(questionId));
}

function dropUnwatchedQuestion(questionId: string) {
  listeners.delete(questionId);
  cache.delete(questionId);
  if (listeners.size === 0) window.removeEventListener('storage', refreshFromOtherTab);
}

export function subscribe(questionId: string, listener: () => void) {
  if (listeners.size === 0) window.addEventListener('storage', refreshFromOtherTab);
  let set = listeners.get(questionId);
  if (!set) {
    set = new Set();
    listeners.set(questionId, set);
  }
  set.add(listener);
  return () => {
    set.delete(listener);
    if (set.size === 0) dropUnwatchedQuestion(questionId);
  };
}

export function getSnapshot(questionId: string): QuestionActionState {
  return getState(questionId);
}

export function toggleQuestionBookmark(questionId: string) {
  const next = toggleBookmark(questionId);
  cache.set(questionId, { ...getState(questionId), isBookmarked: next });
  emit(questionId);
}

export function toggleQuestionKnown(questionId: string) {
  const { is_known: isKnown } = recordReview(questionId, !getState(questionId).isKnown);
  cache.set(questionId, { ...getState(questionId), isKnown });
  emit(questionId);
}
