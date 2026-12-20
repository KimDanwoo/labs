import content from '@views/drive/lib/engine/data/danwoo';

export const LOGBOOK_TITLE = '등대지기 항해일지';

const CHAPTER_NUMERALS = ['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째'] as const;

export interface LogbookChapter {
  readonly label: string;
  readonly text: string;
}

interface LogbookPageBase {
  readonly heading: string;
}

interface ProfilePage extends LogbookPageBase {
  readonly kind: 'profile';
  readonly paragraphs: readonly string[];
}

interface ChaptersPage extends LogbookPageBase {
  readonly kind: 'chapters';
  readonly chapters: readonly LogbookChapter[];
}

interface ResumePage extends LogbookPageBase {
  readonly kind: 'resume';
  readonly note: string;
  readonly link: { readonly label: string; readonly url: string };
}

export type LogbookPage = ProfilePage | ChaptersPage | ResumePage;

export const LOGBOOK_PAGES: readonly LogbookPage[] = [
  { kind: 'profile', heading: '등대지기의 첫 장', paragraphs: content.profile },
  {
    kind: 'chapters',
    heading: '다섯 갈래 항로',
    chapters: content.keywords.map((text, index) => ({
      label: `${CHAPTER_NUMERALS[index] ?? `${index + 1}`} 항로`,
      text,
    })),
  },
  {
    kind: 'resume',
    heading: '이력서 전문',
    note: '지나온 항로는 이력서에 빠짐없이 적어 두었어요. 새 탭에서 펼쳐 보세요.',
    link: { label: '이력서 전문 펼치기', url: content.resumeUrl },
  },
];

export const LOGBOOK_TURN = { previous: '앞 장', next: '다음 장' } as const;

export const LOGBOOK_KEYS = { ArrowLeft: -1, ArrowRight: 1 } as const satisfies Record<string, number>;

export const LOGBOOK_DATE_SLOTS = ['년', '월', '일'] as const;
