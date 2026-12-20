import '@app/globals.css';
import '@repo/fonts/fonts.css';
import { Analytics } from '@vercel/analytics/next';
import type { Metadata } from 'next';

const SITE_URL = 'https://walk.danwoo.dev';
const TITLE = '여름 산책';
const DESCRIPTION = '논길과 강, 바닷길을 따라 천천히 걷는 여름 시골 산책.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'website', locale: 'ko_KR', url: '/' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
