export type OrderGrade = 'pending' | 'correct' | 'wrong';

export function gradeOrder(picked: string[], answer: string[]): OrderGrade {
  if (picked.length < answer.length) return 'pending';
  return picked.every((item, index) => item === answer[index]) ? 'correct' : 'wrong';
}
