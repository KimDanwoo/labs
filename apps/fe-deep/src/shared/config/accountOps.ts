export const ACCOUNT_OP = {
  record: 'record',
  bookmark: 'bookmark',
  setPut: 'set-put',
  setDelete: 'set-delete',
} as const;

export type AccountOpKind = (typeof ACCOUNT_OP)[keyof typeof ACCOUNT_OP];
