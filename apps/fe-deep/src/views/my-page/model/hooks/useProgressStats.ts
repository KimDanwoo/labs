'use client';

import {
  getCurrentStreak,
  getProgressStore,
  getStudyHeatmap,
  summarizeKnown,
  type KnownSummary,
} from '@entities/progress';
import { getAllCategories, getAllQuestions, type Category } from '@entities/question';
import { useEffect, useState } from 'react';

import { useDataVersion } from '@shared/lib/useDataVersion';

import { toPercent } from '@views/my-page/lib/toPercent';

interface OverallStats extends KnownSummary {
  total: number;
}

export type CategoryProgress = KnownSummary;

type CategoryStats = Record<string, CategoryProgress>;

export function useProgressStats() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<OverallStats | null>(null);
  const [categoryStats, setCategoryStats] = useState<CategoryStats>({});
  const [heatmap, setHeatmap] = useState<Record<string, number>>({});
  const [streak, setStreak] = useState(0);
  const [error, setError] = useState<Error | null>(null);
  const dataVersion = useDataVersion();

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const store = getProgressStore();
      const hm = getStudyHeatmap(store.activity);
      setHeatmap(hm);
      setStreak(getCurrentStreak(hm));

      const [cats, allQuestions] = await Promise.all([getAllCategories(), getAllQuestions()]);
      if (cancelled) return;
      setCategories(cats);

      const questionIdsByCategory = new Map<string, string[]>();
      for (const q of allQuestions) {
        const ids = questionIdsByCategory.get(q.category_id);
        if (ids) ids.push(q.id);
        else questionIdsByCategory.set(q.category_id, [q.id]);
      }

      const overall = summarizeKnown(
        allQuestions.map((question) => question.id),
        store.questions,
      );
      setStats({ total: allQuestions.length, ...overall });

      const catStats: CategoryStats = {};
      for (const cat of cats) {
        catStats[cat.id] = summarizeKnown(questionIdsByCategory.get(cat.id) ?? [], store.questions);
      }
      setCategoryStats(catStats);
    }

    load().catch((cause: unknown) => {
      if (!cancelled) setError(new Error('학습 현황을 불러오지 못했습니다.', { cause }));
    });
    return () => {
      cancelled = true;
    };
  }, [dataVersion]);

  const overallPercent = stats ? toPercent(stats.known, stats.total) : 0;

  if (error) throw error;

  return { categories, stats, categoryStats, heatmap, streak, overallPercent };
}

export type ProgressStatsModel = ReturnType<typeof useProgressStats>;
