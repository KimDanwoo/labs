import { OUTBOX_CHANGED_EVENT, STORAGE_KEYS } from '@shared/config/storageKeys';
import { activeOwnerId, dispatchAppEvent, ownerScopedKey } from '@shared/lib/accountScope';
import { readStorage, removeStorage, storageKeys, writeStorage } from '@shared/lib/browserStorage';

export interface AccountOp {
  opId: string;
  ownerId: string;
  generation: number;
  kind: string;
  payload: unknown;
  createdAt: number;
}

const ORDER_WIDTH = 15;

function opPrefix(ownerId: string): string {
  return `${STORAGE_KEYS.OP_PREFIX}:${ownerId}:`;
}

export function opStorageKey(op: Pick<AccountOp, 'ownerId' | 'createdAt' | 'opId'>): string {
  return `${opPrefix(op.ownerId)}${String(op.createdAt).padStart(ORDER_WIDTH, '0')}:${op.opId}`;
}

export function readGeneration(ownerId: string): number {
  const value = Number(readStorage(ownerScopedKey(STORAGE_KEYS.GENERATION, ownerId)));
  const isValidGeneration = Number.isInteger(value) && value >= 0;
  return isValidGeneration ? value : 0;
}

export function writeGeneration(ownerId: string, generation: number): void {
  writeStorage(ownerScopedKey(STORAGE_KEYS.GENERATION, ownerId), String(generation));
}

export function readWriteCount(ownerId: string): number {
  return Number(readStorage(ownerScopedKey(STORAGE_KEYS.WRITES, ownerId))) || 0;
}

function bumpWriteCount(ownerId: string): void {
  writeStorage(ownerScopedKey(STORAGE_KEYS.WRITES, ownerId), String(readWriteCount(ownerId) + 1));
}

function isAccountOp(value: unknown): value is AccountOp {
  const isObject = typeof value === 'object' && value !== null;
  if (!isObject) return false;
  const op = value as Record<string, unknown>;
  const hasIds = typeof op.opId === 'string' && typeof op.ownerId === 'string' && typeof op.kind === 'string';
  return hasIds && Number.isInteger(op.generation) && Number.isFinite(op.createdAt);
}

function parseOp(raw: string | null): AccountOp | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return isAccountOp(value) ? value : null;
  } catch {
    return null;
  }
}

export function enqueueAccountOp(kind: string, payload: unknown, now: number = Date.now()): void {
  const ownerId = activeOwnerId();
  if (!ownerId) return;
  const op: AccountOp = {
    opId: crypto.randomUUID(),
    ownerId,
    generation: readGeneration(ownerId),
    kind,
    payload,
    createdAt: now,
  };
  writeStorage(opStorageKey(op), JSON.stringify(op));
  bumpWriteCount(ownerId);
  dispatchAppEvent(OUTBOX_CHANGED_EVENT);
}

export function listAccountOps(ownerId: string): AccountOp[] {
  const prefix = opPrefix(ownerId);
  const ops: AccountOp[] = [];
  for (const key of storageKeys()
    .filter((candidate) => candidate.startsWith(prefix))
    .sort()) {
    const op = parseOp(readStorage(key));
    if (op) ops.push(op);
    else removeStorage(key);
  }
  return ops;
}

export function removeAccountOp(op: AccountOp): void {
  removeStorage(opStorageKey(op));
}

export function clearAccountOps(ownerId: string): void {
  listAccountOps(ownerId).forEach(removeAccountOp);
}

export function clearAccountStorage(ownerId: string): void {
  const suffix = `:${ownerId}`;
  storageKeys()
    .filter((key) => key.endsWith(suffix) || key.startsWith(opPrefix(ownerId)))
    .forEach(removeStorage);
}
