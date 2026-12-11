export const STORAGE_KEY = {
  SETTINGS: 'gostop:settings',
  RECORD: 'gostop:record',
  WALLET: 'gostop:wallet',
  STORY: 'gostop:story',
} as const;

export const ACCOUNT_KEYS: readonly string[] = [STORAGE_KEY.RECORD, STORAGE_KEY.WALLET, STORAGE_KEY.STORY];
