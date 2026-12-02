export const HAVRUTA_API_PATH = '/api/havruta';
export const HAVRUTA_MESSAGE_MAX_LENGTH = 2000;
export const HAVRUTA_PARTNER_MESSAGE_MAX_LENGTH = 8000;
export const HAVRUTA_MAX_MESSAGES = 40;
export const HAVRUTA_WRAP_UP_TURNS = 6;
export const HAVRUTA_QUESTION_ID_PATTERN = /^q-\d+$/;

export const HAVRUTA_MODES = ['chat', 'wrap-up'] as const;

export const HAVRUTA_ROLE_LABEL = {
  partner: '짝',
  learner: '나',
} as const;

export const HAVRUTA_VERDICT_PREFIX = '판정:';
export const HAVRUTA_VERDICTS = ['충분', '보충 필요'] as const;
