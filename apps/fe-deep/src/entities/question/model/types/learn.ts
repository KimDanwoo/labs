import type {
  QUICK_CHECK_TYPES,
  SEQUENCE_DIRECTIONS,
  TIMELINE_KINDS,
  VIZ_ITEM_MARKS,
  VIZ_TYPES,
} from '@entities/question/model/constants/learn';

export type QuickCheckType = (typeof QUICK_CHECK_TYPES)[number];
export type VizType = (typeof VIZ_TYPES)[number];
export type SequenceDirection = (typeof SEQUENCE_DIRECTIONS)[number];
export type VizItemMark = (typeof VIZ_ITEM_MARKS)[number];
export type TimelineKind = (typeof TIMELINE_KINDS)[number];

export interface LearnStep {
  title: string;
  description: string;
}

export interface LearnMyth {
  wrong: string;
  right: string;
}

export interface OrderCheck {
  type: 'order';
  prompt: string;
  items: string[];
}

export interface OxCheck {
  type: 'ox';
  text: string;
  answer: boolean;
  why: string;
}

export type QuickCheck = OrderCheck | OxCheck;

export interface FlowStep {
  label: string;
  caption: string;
  skip: boolean;
}

export interface FlowViz {
  type: 'flow';
  steps: FlowStep[];
}

export type SequencePair<T> = [T, T];

export interface SequenceMessage {
  direction: SequenceDirection;
  label: string;
  detail: string;
}

export interface SequenceFrame {
  message_count: number;
  caption: string;
  facts: SequencePair<string[]>;
}

export interface SequenceViz {
  type: 'sequence';
  actors: SequencePair<string>;
  fact_labels: SequencePair<string> | null;
  messages: SequenceMessage[];
  frames: SequenceFrame[];
}

export interface VizItem {
  text: string;
  mark: VizItemMark | null;
}

export interface BoardColumn {
  id: string;
  title: string;
}

export interface BoardFrame {
  caption: string;
  line: number | null;
  columns: Record<string, VizItem[]>;
}

export interface BoardViz {
  type: 'board';
  code: string[] | null;
  columns: BoardColumn[];
  frames: BoardFrame[];
}

export interface TimelineSegment {
  label: string;
  start: number;
  end: number;
  kind: TimelineKind;
}

export interface TimelineMilestones {
  visible_at: number;
  interactive_at: number;
}

export interface TimelineRow {
  name: string;
  milestones: TimelineMilestones | null;
  segments: TimelineSegment[];
}

export interface TimelineFrame {
  at: number;
  caption: string;
}

export interface TimelineViz {
  type: 'timeline';
  note: string;
  rows: TimelineRow[];
  frames: TimelineFrame[];
}

export type ConceptViz = FlowViz | SequenceViz | BoardViz | TimelineViz;

export interface LearnContent {
  question_id: string;
  guess: string;
  summary: string;
  why: string;
  steps: LearnStep[];
  analogy: string;
  myths: LearnMyth[];
  checks: QuickCheck[];
  sources: string[];
  viz: ConceptViz | null;
}
