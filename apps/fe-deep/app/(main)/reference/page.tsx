import { pageMetadata } from '@shared/config/seo';

export const metadata = pageMetadata(
  '/reference',
  '프론트엔드 면접 질문과 레퍼런스',
  'JavaScript, TypeScript, React, Next.js, 브라우저, 네트워크 등 프론트엔드 기술 면접 질문과 답변을 주제별로 찾아보세요.',
);

export { ReferenceView as default } from '@views/reference';
