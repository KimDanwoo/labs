import { isBookmarked, toggleBookmark } from '@entities/bookmark';
import { getQuestionRecord, recordReview } from '@entities/progress';
import { subscribeDataChanged } from '@shared/lib/accountScope';

type QuestionActionState = {
  isBookmarked: boolean;
  isKnown: boolean;
};

const cache = new Map<string, QuestionActionState>();
const listeners = new Map<string, Set<() => void>>();
let stopWatchingData: (() => void) | null = null;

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
  const isLastListener = listeners.size === 0;
  if (isLastListener) {
    stopWatchingData?.();
    stopWatchingData = null;
  }
}

export function subscribe(questionId: string, listener: () => void) {
  stopWatchingData ??= subscribeDataChanged(refreshFromOtherTab);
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
