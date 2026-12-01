interface QuizResultProps {
  isCorrect: boolean;
  detail: string;
}

export function QuizResult({ isCorrect, detail }: QuizResultProps) {
  return (
    <p role="status" className={isCorrect ? 'text-sm text-success' : 'text-sm text-error'}>
      <span className="font-semibold">{isCorrect ? '맞았어요. ' : '아쉬워요. '}</span>
      {detail}
    </p>
  );
}
