'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { learnQuestionPath } from '@views/learn/lib/learnQuestionPath';

export function usePrefetchQuestion(questionId: string | undefined) {
  const router = useRouter();

  useEffect(() => {
    if (questionId === undefined) return;
    router.prefetch(learnQuestionPath(questionId));
  }, [router, questionId]);
}
