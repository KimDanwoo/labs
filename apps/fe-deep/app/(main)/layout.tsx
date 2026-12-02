import { Footer } from '@app/layout/Footer';
import { Header } from '@app/layout/Header';
import { ScrollToTop } from '@app/layout/ScrollToTop';
import { Suspense } from 'react';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen min-w-[340px] has-data-one-screen:h-dvh has-data-one-screen:min-h-0 has-data-one-screen:overflow-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:text-sm"
      >
        본문으로 건너뛰기
      </a>
      <Suspense fallback={null}>
        <ScrollToTop />
      </Suspense>
      <Header />
      <main
        id="main-content"
        className="flex-1 has-data-one-screen:flex has-data-one-screen:min-h-0 has-data-one-screen:flex-col"
      >
        {children}
      </main>
      <Footer />
    </div>
  );
}
