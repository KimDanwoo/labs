'use client';

import Link from 'next/link';

import { FOOTER_NAV_LINKS, LEGAL_LINKS, SITE_NAME } from '@app/config/navigation';
import { observeFooterHeight } from '@app/lib/observeFooterHeight';

export function Footer() {
  return (
    <footer
      ref={observeFooterHeight}
      className="sticky bottom-0 z-40 border-t border-border/50 bg-background in-has-data-one-screen:hidden"
    >
      <div className="bg-muted/30">
        <div className="container mx-auto max-w-7xl px-4 py-3 sm:py-6 flex flex-wrap items-center justify-center sm:justify-between gap-x-3 gap-y-1 sm:gap-4">
          <span className="hidden sm:inline text-sm font-semibold tracking-tight">{SITE_NAME}</span>
          <nav className="flex gap-3 sm:gap-6 text-xs sm:text-sm text-muted-foreground" aria-label="푸터 네비게이션">
            {FOOTER_NAV_LINKS.map(({ href, label }) => (
              <Link key={href} href={href} className="hover:text-foreground transition-colors duration-200">
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-4 gap-y-1 text-xs text-muted-foreground/70">
            {LEGAL_LINKS.map(({ href, label }) => (
              <Link key={href} href={href} className="hover:text-foreground transition-colors duration-200">
                {label}
              </Link>
            ))}
            <span className="hidden sm:inline">
              &copy; {new Date().getFullYear()} {SITE_NAME}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
