'use client';

import {
  SERVER_SNAPSHOT,
  getSnapshot,
  subscribe,
  toggleQuestionBookmark,
  toggleQuestionKnown,
} from '@views/reference/model/store/questionActionsStore';
import { useCallback, useSyncExternalStore } from 'react';

export function useQuestionActions(questionId: string) {
  const state = useSyncExternalStore(
    useCallback((listener) => subscribe(questionId, listener), [questionId]),
    useCallback(() => getSnapshot(questionId), [questionId]),
    () => SERVER_SNAPSHOT,
  );

  const handleBookmarkToggle = useCallback(() => toggleQuestionBookmark(questionId), [questionId]);
  const handleKnownToggle = useCallback(() => toggleQuestionKnown(questionId), [questionId]);

  return {
    isBookmarked: state.isBookmarked,
    isKnown: state.isKnown,
    handleBookmarkToggle,
    handleKnownToggle,
  };
}
