export function havrutaErrorMessage(caught: unknown): string {
  return caught instanceof Error ? caught.message : '하브루타 대화 중 문제가 생겼어요.';
}
