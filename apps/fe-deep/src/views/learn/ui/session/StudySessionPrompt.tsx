import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

export function StudySessionPrompt() {
  const { content } = useStudySessionContext();

  return (
    <div className="flex flex-col items-center justify-center min-h-[96px] mb-8">
      <p className="text-xl font-bold text-center leading-relaxed whitespace-pre-line">{content.prompt}</p>
    </div>
  );
}
