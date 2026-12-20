export const LEARN_INDEX_QUERY_KEY = ['learn', 'index'] as const;

export function learnContentQueryKey(questionId: string) {
  return ['learn', 'content', questionId] as const;
}
