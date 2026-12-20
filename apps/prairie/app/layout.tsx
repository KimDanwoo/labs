import '@app/globals.css';
import { AppProviders } from '@app/providers/AppProviders';
import '@repo/fonts/fonts.css';
import { Analytics } from '@vercel/analytics/next';
import type { Metadata } from 'next';
import { Geist_Mono } from 'next/font/google';

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://prairie.danwoo.dev'),
  title: '유니콘 러시 · Unicorn Rush',
  applicationName: 'Unicorn Rush',
  twitter: { card: 'summary_large_image' },
  description: '유니콘을 타고 초원과 하늘을 탐험하는 3D 비행 플레이그라운드. 공중 회전과 제로백 스킬을 즐겨보세요.',
  openGraph: {
    title: '유니콘 러시 · Unicorn Rush',
    siteName: 'Unicorn Rush',
    description: '유니콘과 함께하는 3D 비행. 공중 회전, 별가루, 제로백 가속.',
    locale: 'ko_KR',
    type: 'website',
  },
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <AppProviders>{children}</AppProviders>
        <Analytics />
      </body>
    </html>
  );
}
