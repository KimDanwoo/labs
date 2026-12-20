export const CATEGORY = {
  id: 'cat-1',
  slug: 'javascript',
  title: 'JavaScript',
  order_num: 1,
  icon: 'JS',
  description: 'JavaScript 학습',
  question_count: 1,
};

export const QUESTION = {
  id: 'q-1',
  category_id: CATEGORY.id,
  question: 'JavaScript는 무엇인가요?',
  answer: '프로그래밍 언어입니다.',
  sub_category: '기초',
  difficulty: 'easy',
  order_num: 1,
  tags: ['JavaScript'],
  show_in_daily: true,
  show_in_flashcard: true,
  follow_ups: [],
};

export const CONTENT = { categories: [CATEGORY], questions: [QUESTION] };

export const SECOND_QUESTION = { ...QUESTION, id: 'q-2', question: '클로저는 무엇인가요?', order_num: 2 };
export const TWO_QUESTION_CONTENT = {
  categories: [{ ...CATEGORY, question_count: 2 }],
  questions: [QUESTION, SECOND_QUESTION],
};
export const EMPTY_CONTENT = { categories: [{ ...CATEGORY, question_count: 0 }], questions: [] };

export const LEARN_CONTENT = {
  question_id: QUESTION.id,
  guess: '자바스크립트는 어디에서 실행될까요?',
  summary: '웹 페이지를 움직이게 하는 프로그래밍 언어예요.',
  why: '정적인 HTML에 동작을 더하려면 코드가 필요해요.',
  steps: [{ title: '불러오기', description: '브라우저가 스크립트를 받아요.' }],
  analogy: '무대(HTML) 위 배우의 대본 같은 역할이에요.',
  myths: [{ wrong: '자바와 같은 언어다', right: '이름만 비슷한 다른 언어예요.' }],
  checks: [
    { type: 'order', prompt: '순서대로 고르세요.', items: ['받기', '해석', '실행'] },
    {
      type: 'ox',
      text: '자바스크립트는 브라우저에서만 실행된다.',
      answer: false,
      why: 'Node.js 같은 서버에서도 실행돼요.',
    },
  ],
  sources: ['https://developer.mozilla.org/en-US/docs/Web/JavaScript'],
  viz: null,
};

export const BOARD_VIZ = {
  type: 'board',
  code: ['console.log("A");', 'setTimeout(() => console.log("B"), 0);'],
  columns: [
    { id: 'stack', title: '콜 스택' },
    { id: 'out', title: '콘솔 출력' },
  ],
  frames: [
    {
      caption: '첫 줄을 실행해요.',
      line: 0,
      columns: { stack: [{ text: 'console.log("A")', mark: null }], out: [{ text: 'A', mark: 'new' }] },
    },
    {
      caption: '타이머를 맡겨요.',
      line: 1,
      columns: { stack: [{ text: 'setTimeout(...)', mark: 'hot' }], out: [{ text: 'A', mark: 'new' }] },
    },
  ],
};
