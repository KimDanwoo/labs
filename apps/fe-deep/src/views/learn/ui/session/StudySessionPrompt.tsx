import { useSessionLayout } from '@views/learn/model/hooks/useSessionLayout';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';
import { StudySessionPromptLine } from '@views/learn/ui/session/StudySessionPromptLine';

export function StudySessionPrompt() {
  const { content } = useStudySessionContext();
  const layout = useSessionLayout();

  if (layout === 'screen') return <StudySessionPromptLine prompt={content.prompt} />;
  return (
    <div className="flex flex-col items-center justify-center min-h-[96px] mb-8">
      <p className="text-xl font-bold text-center leading-relaxed whitespace-pre-line">{content.prompt}</p>
    </div>
  );
}
