'use client';

import { normalizeSetName, parseCustomSets } from '@entities/custom-set/lib/parseCustomSets';
import { CUSTOM_SET_STORE_VERSION } from '@entities/custom-set/model/constants/constants';
import type { CustomSet, CustomSetDraft } from '@entities/custom-set/model/types/types';
import { STORAGE_KEYS } from '@shared/config/storageKeys';

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.CUSTOM_SETS);
  } catch {
    return null;
  }
}

const NO_SETS: CustomSet[] = [];
const listeners = new Set<() => void>();
let snapshot: { raw: string | null; sets: CustomSet[] } | null = null;

function notify() {
  listeners.forEach((listener) => listener());
}

function writeSets(sets: CustomSet[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_SETS, JSON.stringify({ version: CUSTOM_SET_STORE_VERSION, sets }));
  } catch (cause) {
    throw new Error('브라우저 저장소에 저장하지 못했어요. 저장 공간이나 사생활 보호 모드를 확인해 주세요.', { cause });
  }
  notify();
}

export function subscribeCustomSets(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

export function getCustomSetsSnapshot(): CustomSet[] {
  const raw = readRaw();
  if (snapshot?.raw !== raw) snapshot = { raw, sets: parseCustomSets(raw) };
  return snapshot.sets;
}

export function getServerCustomSetsSnapshot(): CustomSet[] {
  return NO_SETS;
}

export function getCustomSets(): CustomSet[] {
  if (typeof window === 'undefined') return [];
  return parseCustomSets(readRaw());
}

export function getCustomSet(id: string): CustomSet | null {
  return getCustomSets().find((set) => set.id === id) ?? null;
}

export function saveCustomSet(draft: CustomSetDraft, now: Date = new Date()): CustomSet {
  const name = normalizeSetName(draft.name);
  const questionIds = [...new Set(draft.questionIds)];
  if (!name) throw new Error('세트 이름을 입력해 주세요.');
  if (questionIds.length === 0) throw new Error('질문을 하나 이상 골라 주세요.');
  const saved: CustomSet = {
    id: draft.id ?? crypto.randomUUID(),
    name,
    question_ids: questionIds,
    updated_at: now.toISOString(),
  };
  const others = getCustomSets().filter((set) => set.id !== saved.id);
  writeSets([saved, ...others]);
  return saved;
}

export function deleteCustomSet(id: string) {
  writeSets(getCustomSets().filter((set) => set.id !== id));
}
