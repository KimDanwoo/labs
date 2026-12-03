export const QUESTION_GUIDES = [
  {
    slug: 'javascript-event-loop',
    categorySlug: 'javascript',
    questionId: 'q-16',
    title: '자바스크립트 이벤트 루프와 실행 순서',
    description:
      '콜 스택과 태스크, 마이크로태스크를 구분하고 Promise.then과 setTimeout 중 무엇이 먼저 실행되는지 코드 예제로 확인하세요.',
  },
  {
    slug: 'javascript-closure',
    categorySlug: 'javascript',
    questionId: 'q-14',
    title: '자바스크립트 클로저와 렉시컬 스코프',
    description:
      '함수가 선언된 환경을 기억하는 클로저의 원리, 카운터 예제와 React의 오래된 상태 참조 문제를 살펴보세요.',
  },
  {
    slug: 'promise-async-await',
    categorySlug: 'javascript',
    questionId: 'q-15',
    title: 'Promise와 async/await의 차이',
    description: 'Promise 체이닝과 async/await로 비동기 코드를 작성하는 방식, 에러 처리에서 달라지는 점을 비교하세요.',
  },
  {
    slug: 'browser-rendering',
    categorySlug: 'browser',
    questionId: 'q-39',
    title: '브라우저 렌더링 과정',
    description:
      'HTML과 CSS가 DOM·CSSOM으로 파싱된 뒤 레이아웃, 페인트, 합성을 거쳐 화면에 나타나는 과정을 공부하세요.',
  },
  {
    slug: 'react-usememo-usecallback',
    categorySlug: 'react',
    questionId: 'q-29',
    title: 'React useMemo와 useCallback의 차이',
    description: '계산 결과와 함수 참조를 각각 언제 메모이제이션하는지, 두 React 훅을 사례와 함께 비교하세요.',
  },
  {
    slug: 'typescript-type-narrowing',
    categorySlug: 'typescript',
    questionId: 'q-24',
    title: 'TypeScript 타입 가드와 타입 좁히기',
    description: 'typeof, in, 사용자 정의 타입 가드로 유니언 타입의 범위를 좁히는 방법을 코드 예제로 확인하세요.',
  },
];

export function questionGuideHref(slug: string) {
  return `/guides/${slug}`;
}
