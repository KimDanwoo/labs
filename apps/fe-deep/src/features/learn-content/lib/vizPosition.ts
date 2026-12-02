export interface VizPosition {
  index: number;
  previousIndex: number | null;
}

export type VizKeyAction = 'prev' | 'next' | 'toggle';

export interface VizKeyInput {
  key: string;
  tagName: string;
  isContentEditable: boolean;
  hasModifier: boolean;
}

export const VIZ_START: VizPosition = { index: 0, previousIndex: null };

const VIZ_KEY_ACTION: Partial<Record<string, VizKeyAction>> = {
  ArrowLeft: 'prev',
  ArrowRight: 'next',
  ' ': 'toggle',
};

const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);
const NATIVE_SPACE_TAGS = new Set(['BUTTON', 'A', 'SUMMARY']);

export function moveVizPosition(position: VizPosition, next: number, lastIndex: number): VizPosition {
  const index = Math.max(0, Math.min(next, lastIndex));
  if (index === position.index) return position;
  return { index, previousIndex: position.index };
}

export function vizKeyAction({ key, tagName, isContentEditable, hasModifier }: VizKeyInput): VizKeyAction | null {
  const action = VIZ_KEY_ACTION[key] ?? null;
  const isEditing = isContentEditable || EDITABLE_TAGS.has(tagName);
  const isNativeSpace = action === 'toggle' && NATIVE_SPACE_TAGS.has(tagName);
  const shouldIgnore = hasModifier || isEditing || isNativeSpace;
  if (shouldIgnore) return null;
  return action;
}
