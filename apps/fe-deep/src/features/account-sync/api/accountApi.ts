import { createLabBrowserClient } from '@repo/supabase/browser';

import type { QuestionRecord } from '@entities/progress';
import { ACCOUNT_OP } from '@shared/config/accountOps';
import type { AccountOp } from '@shared/lib/accountOutbox';

import type { ImportPayload } from '@features/account-sync/model/types/sync';

export interface ApiResult {
  data?: unknown;
  error: { code?: string } | null;
  status?: number;
}

type UnknownRecord = Record<string, unknown>;

const INVALID_PAYLOAD: ApiResult = { error: { code: '22023' } };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function fedeep() {
  return createLabBrowserClient().schema('fedeep');
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function sendRecord(op: AccountOp, payload: UnknownRecord): PromiseLike<ApiResult> {
  const record = payload.record as QuestionRecord | undefined;
  const isValid = isRecord(record) && isText(record.question_id) && isText(payload.day);
  if (!isValid) return Promise.resolve(INVALID_PAYLOAD);
  return fedeep().rpc('put_record', {
    expected_user: op.ownerId,
    expected_generation: op.generation,
    record_question_id: record.question_id,
    record_is_known: record.is_known,
    record_recheck_count: record.recheck_count,
    record_next_check: record.next_check,
    record_last_reviewed: record.last_reviewed,
    activity_day: payload.day,
  });
}

function sendBookmark(op: AccountOp, payload: UnknownRecord): PromiseLike<ApiResult> {
  const isValid = isText(payload.questionId) && typeof payload.isOn === 'boolean';
  if (!isValid) return Promise.resolve(INVALID_PAYLOAD);
  return fedeep().rpc('set_bookmark', {
    expected_user: op.ownerId,
    expected_generation: op.generation,
    bookmark_question_id: payload.questionId,
    is_on: payload.isOn,
  });
}

function sendSetPut(op: AccountOp, payload: UnknownRecord): PromiseLike<ApiResult> {
  const isValid =
    isText(payload.id) && UUID.test(payload.id) && isText(payload.name) && Array.isArray(payload.question_ids);
  if (!isValid) return Promise.resolve(INVALID_PAYLOAD);
  return fedeep().rpc('put_custom_set', {
    expected_user: op.ownerId,
    expected_generation: op.generation,
    set_id: payload.id,
    set_name: payload.name,
    set_question_ids: payload.question_ids,
  });
}

function sendSetDelete(op: AccountOp, payload: UnknownRecord): PromiseLike<ApiResult> {
  const isValid = isText(payload.id) && UUID.test(payload.id);
  if (!isValid) return Promise.resolve(INVALID_PAYLOAD);
  return fedeep().rpc('delete_custom_set', {
    expected_user: op.ownerId,
    expected_generation: op.generation,
    set_id: payload.id,
  });
}

const SENDERS: Record<string, (op: AccountOp, payload: UnknownRecord) => PromiseLike<ApiResult>> = {
  [ACCOUNT_OP.record]: sendRecord,
  [ACCOUNT_OP.bookmark]: sendBookmark,
  [ACCOUNT_OP.setPut]: sendSetPut,
  [ACCOUNT_OP.setDelete]: sendSetDelete,
};

export async function sendAccountOp(op: AccountOp): Promise<ApiResult> {
  const send = SENDERS[op.kind];
  const isSendable = send !== undefined && isRecord(op.payload);
  if (!isSendable) return INVALID_PAYLOAD;
  return send(op, op.payload as UnknownRecord);
}

export async function fetchAccountSnapshot(): Promise<ApiResult> {
  return fedeep().rpc('snapshot');
}

export async function importLocalRecords(
  ownerId: string,
  importId: string,
  payload: ImportPayload,
): Promise<ApiResult> {
  return fedeep().rpc('import_local', { expected_user: ownerId, import_key: importId, payload });
}

export async function deleteAccountData(): Promise<ApiResult> {
  return fedeep().rpc('delete_my_data');
}
