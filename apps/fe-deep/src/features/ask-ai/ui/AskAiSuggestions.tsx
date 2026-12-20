'use client';

import { Button } from '@shared/ui/Button';

import { ASK_AI_MODE_GUIDE, ASK_AI_SUGGESTIONS } from '@features/ask-ai/config/askAi';
import { useAskAiContext } from '@features/ask-ai/model/hooks/useAskAiContext';

export function AskAiSuggestions() {
  const { messages, mode, isStreaming, ask } = useAskAiContext();
  const hasConversation = messages.length > 0;

  if (hasConversation) return null;

  return (
    <div className="shrink-0 space-y-2.5">
      <p className="text-sm text-muted-foreground">어떤 게 어려운지 편하게 물어보세요. {ASK_AI_MODE_GUIDE[mode]}</p>
      <div role="group" aria-label="자주 하는 질문" className="flex flex-wrap gap-1.5">
        {ASK_AI_SUGGESTIONS.map((suggestion) => (
          <Button
            key={suggestion}
            variant="outline"
            size="sm"
            disabled={isStreaming}
            onClick={() => ask(suggestion)}
            className="rounded-full"
          >
            {suggestion}
          </Button>
        ))}
      </div>
    </div>
  );
}
