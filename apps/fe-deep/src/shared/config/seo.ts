import type { Metadata } from 'next';

export const SITE_NAME = '프딥';
export const HOME_TITLE = '프딥 | 프론트엔드 면접 질문과 개념 학습';
export const HOME_DESCRIPTION =
  'JavaScript, TypeScript, React, 브라우저 등 프론트엔드 기술 면접 질문을 개념과 코드 예제로 공부하세요. 답을 떠올리고 모범 답변과 비교하며 복습할 수 있어요.';

const SHARE_IMAGE = { url: '/opengraph-image.png', alt: '프딥, 프론트엔드 개념 학습' };

export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      url: path,
      type: 'website',
      locale: 'ko_KR',
      siteName: SITE_NAME,
      title,
      description,
      images: [SHARE_IMAGE],
    },
    twitter: { card: 'summary_large_image', title, description, images: [SHARE_IMAGE] },
  };
}
