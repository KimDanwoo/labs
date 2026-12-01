'use client';

import { normalizeSetName, parseCustomSets } from '@entities/custom-set/lib/parseCustomSets';
import { CUSTOM_SET_QUESTION_LIMIT, CUSTOM_SET_STORE_VERSION } from '@entities/custom-set/model/constants/constants';
import type { CustomSet, CustomSetDraft } from '@entities/custom-set/model/types/types';
import { ACCOUNT_OP } from '@shared/config/accountOps';
import { STORAGE_KEYS } from '@shared/config/storageKeys';
import { enqueueAccountOp } from '@shared/lib/accountOutbox';
import { ownerScopedKey, scopedKey, subscribeDataChanged } from '@shared/lib/accountScope';
import { readStorage, writeStorage } from '@shared/lib/browserStorage';

function readRaw(): string | null {
  return readStorage(scopedKey(STORAGE_KEYS.CUSTOM_SETS));
}

function serializeSets(sets: CustomSet[]): string {
  return JSON.stringify({ version: CUSTOM_SET_STORE_VERSION, sets });
}

const NO_SETS: CustomSet[] = [];
const listeners = new Set<() => void>();
let snapshot: { raw: string | null; sets: CustomSet[] } | null = null;

function notify() {
  listeners.forEach((listener) => listener());
}

function writeSets(sets: CustomSet[]) {
  writeStorage(scopedKey(STORAGE_KEYS.CUSTOM_SETS), serializeSets(sets));
  notify();
}

export function readCustomSets(ownerId: string | null): CustomSet[] {
  return parseCustomSets(readStorage(ownerScopedKey(STORAGE_KEYS.CUSTOM_SETS, ownerId)));
}

export function replaceCustomSets(ownerId: string | null, sets: CustomSet[]) {
  writeStorage(ownerScopedKey(STORAGE_KEYS.CUSTOM_SETS, ownerId), serializeSets(sets));
  notify();
}

export function subscribeCustomSets(listener: () => void) {
  listeners.add(listener);
  const unsubscribe = subscribeDataChanged(listener);
  return () => {
    listeners.delete(listener);
    unsubscribe();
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
  if (questionIds.length > CUSTOM_SET_QUESTION_LIMIT)
    throw new Error(`한 세트에는 질문을 ${CUSTOM_SET_QUESTION_LIMIT}개까지 담을 수 있어요.`);
  const saved: CustomSet = {
    id: draft.id ?? crypto.randomUUID(),
    name,
    question_ids: questionIds,
    updated_at: now.toISOString(),
  };
  const others = getCustomSets().filter((set) => set.id !== saved.id);
  enqueueAccountOp(ACCOUNT_OP.setPut, { id: saved.id, name: saved.name, question_ids: saved.question_ids });
  writeSets([saved, ...others]);
  return saved;
}

export function deleteCustomSet(id: string) {
  enqueueAccountOp(ACCOUNT_OP.setDelete, { id });
  writeSets(getCustomSets().filter((set) => set.id !== id));
}
