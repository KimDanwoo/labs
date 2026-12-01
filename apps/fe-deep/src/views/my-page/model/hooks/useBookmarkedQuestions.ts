'use client';

import { toggleBookmark, useBookmarkIds } from '@entities/bookmark';
import { getAllCategories, getQuestionsByIds, type Category, type Question } from '@entities/question';
import { useEffect, useState } from 'react';

export function useBookmarkedQuestions() {
  const ids = useBookmarkIds();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadedQuestions, setLoadedQuestions] = useState<Question[]>([]);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (ids.length === 0) return undefined;
    Promise.all([getAllCategories(), getQuestionsByIds(ids)])
      .then(([cats, qs]) => {
        if (!cancelled) {
          setCategories(cats);
          setLoadedQuestions(qs);
        }
      })
      .catch((cause: unknown) => {
        if (!cancelled) setError(new Error('북마크한 질문을 불러오지 못했습니다.', { cause }));
      });
    return () => {
      cancelled = true;
    };
  }, [ids]);

  const bookmarkedQuestions = loadedQuestions.filter((question) => ids.includes(question.id));
  const handleRemoveBookmark = (questionId: string) => toggleBookmark(questionId);
  const getCategoryForQuestion = (categoryId: string) => categories.find((c) => c.id === categoryId);

  if (error) throw error;

  return { bookmarkedQuestions, handleRemoveBookmark, getCategoryForQuestion };
}

export type BookmarksModel = ReturnType<typeof useBookmarkedQuestions>;
