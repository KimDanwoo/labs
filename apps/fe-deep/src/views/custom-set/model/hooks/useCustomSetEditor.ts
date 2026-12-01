'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';

import {
  CUSTOM_SET_QUERY_PARAM,
  LEARN_PATH,
  customSetLearnHref,
  deleteCustomSet,
  getCustomSet,
  saveCustomSet,
} from '@entities/custom-set';

import { loadEditorContent } from '@views/custom-set/api/loadEditorContent';
import { STORAGE_FAILURE_MESSAGE } from '@views/custom-set/config/editor';
import { CUSTOM_SET_CONTENT_QUERY_KEY } from '@views/custom-set/config/queryKeys';
import { groupQuestions, orderByContent } from '@views/custom-set/lib/groupQuestions';

function addIds(current: string[], ids: string[]): string[] {
  return [...new Set([...current, ...ids])];
}

export function useCustomSetEditor() {
  const router = useRouter();
  const requestedId = useSearchParams().get(CUSTOM_SET_QUERY_PARAM);
  const [editing] = useState(() => (requestedId ? getCustomSet(requestedId) : null));
  const [name, setName] = useState(editing?.name ?? '');
  const [selectedIds, setSelectedIds] = useState<string[]>(editing?.question_ids ?? []);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const content = useQuery({ queryKey: CUSTOM_SET_CONTENT_QUERY_KEY, queryFn: loadEditorContent });

  const groups = useMemo(
    () => (content.data ? groupQuestions(content.data.categories, content.data.questions, query) : []),
    [content.data, query],
  );
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  const pickedIds = useMemo(
    () => orderByContent(selectedIds, content.data?.questions ?? []),
    [selectedIds, content.data],
  );
  const hasContent = content.data !== undefined;

  const toggle = (id: string) =>
    setSelectedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  const setMany = (ids: string[], isOn: boolean) =>
    setSelectedIds((current) => (isOn ? addIds(current, ids) : current.filter((id) => !ids.includes(id))));

  const runStorage = (action: () => string) => {
    try {
      router.push(action());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : STORAGE_FAILURE_MESSAGE);
    }
  };

  const save = () =>
    runStorage(() => customSetLearnHref(saveCustomSet({ id: editing?.id ?? null, name, questionIds: pickedIds }).id));

  const remove = () => {
    if (!editing) return;
    runStorage(() => {
      deleteCustomSet(editing.id);
      return LEARN_PATH;
    });
  };

  if (content.error) throw new Error('질문 목록을 불러오지 못했습니다.', { cause: content.error });

  return {
    isEditing: editing !== null,
    isLoading: content.isPending,
    name,
    setName,
    query,
    setQuery,
    groups,
    selected,
    selectedCount: pickedIds.length,
    canSave: hasContent && name.trim().length > 0 && pickedIds.length > 0,
    error,
    isConfirmingDelete,
    setIsConfirmingDelete,
    toggle,
    setMany,
    save,
    remove,
  };
}

export type CustomSetEditorModel = ReturnType<typeof useCustomSetEditor>;
