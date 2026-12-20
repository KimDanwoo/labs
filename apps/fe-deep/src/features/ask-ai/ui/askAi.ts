import { AskAiComposer } from '@features/ask-ai/ui/AskAiComposer';
import { AskAiError } from '@features/ask-ai/ui/AskAiError';
import { AskAiMessages } from '@features/ask-ai/ui/AskAiMessages';
import { AskAiRoot } from '@features/ask-ai/ui/AskAiRoot';
import { AskAiSuggestions } from '@features/ask-ai/ui/AskAiSuggestions';

export const AskAi = {
  Root: AskAiRoot,
  Suggestions: AskAiSuggestions,
  Messages: AskAiMessages,
  Error: AskAiError,
  Composer: AskAiComposer,
};
