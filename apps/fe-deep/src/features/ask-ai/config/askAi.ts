import type { AskAiMode } from '@features/ask-ai/model/types/askAi';

export const ASK_AI_API_PATH = '/api/ask';
export const ASK_AI_MESSAGE_MAX_LENGTH = 1000;
export const ASK_AI_PARTNER_MESSAGE_MAX_LENGTH = 8000;
export const ASK_AI_MAX_MESSAGES = 30;
export const ASK_AI_QUESTION_ID_PATTERN = /^q-\d+$/;

export const ASK_AI_MODES = ['hint', 'explain'] as const;

export const ASK_AI_ROLE_LABEL = {
  partner: 'AI',
  learner: '나',
} as const;

export const ASK_AI_SUGGESTIONS = [
  '더 쉽게 설명해 줘',
  '예시를 들어 줘',
  '이게 왜 필요해?',
  '면접에선 어떻게 말해?',
] as const;

export const ASK_AI_COMPOSER_ID = 'ask-ai-composer';
export const ASK_AI_COMPOSER_ROWS = 2;
export const ASK_AI_AVAILABILITY_QUERY_KEY = ['ask-ai', 'availability'] as const;

export const ASK_AI_MODE_GUIDE: Record<AskAiMode, string> = {
  hint: '아직 답을 떠올리는 중이라 정답 대신 힌트로 도와줄게요.',
  explain: '어려운 부분을 쉬운 말로 풀어 줄게요.',
};
