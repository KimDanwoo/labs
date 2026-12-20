export type SessionLayout = 'flow' | 'screen';

export const SESSION_CONTAINER_CLASS: Record<SessionLayout, string> = {
  flow: '',
  screen: 'flex min-h-0 flex-1 flex-col py-3 sm:py-5',
};

export const SESSION_HEADER_CLASS: Record<SessionLayout, string> = {
  flow: 'mb-8',
  screen: 'mb-3 shrink-0',
};

export const SESSION_CARD_FRAME_CLASS: Record<SessionLayout, string> = {
  flow: '',
  screen: 'flex min-h-0 flex-1 flex-col',
};

export const SESSION_CARD_CLASS: Record<SessionLayout, string> = {
  flow: 'min-h-[300px] p-6',
  screen: 'min-h-0 flex-1 gap-3 border-0 bg-transparent p-0 shadow-none sm:border sm:bg-card sm:p-5 sm:shadow-sm',
};

export const SESSION_BADGES_CLASS: Record<SessionLayout, string> = {
  flow: 'mb-5',
  screen: 'shrink-0 [@media(max-height:40rem)]:hidden',
};

export const LEARN_STAGE_FRAME_CLASS: Record<SessionLayout, string> = {
  flow: '',
  screen: 'flex min-h-0 flex-1 flex-col',
};

export type PromptLineState = 'collapsed' | 'expanded';

export const PROMPT_LINE_TEXT_CLASS: Record<PromptLineState, string> = {
  collapsed: 'truncate',
  expanded: 'whitespace-pre-line',
};

export const PROMPT_LINE_ICON_CLASS: Record<PromptLineState, string> = {
  collapsed: '',
  expanded: 'rotate-180',
};

export const SESSION_HEADER_ACTION_CLASS = 'gap-1 text-muted-foreground h-7 px-2';
