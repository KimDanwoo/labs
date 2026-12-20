'use client';

import type { ReactNode } from 'react';

import { CHAT_ENTER_CLASS } from '@shared/config/chat';
import { cn } from '@shared/lib/cn';
import { chatMarkdownStyles } from '@shared/ui/chat';
import { MarkdownRenderer } from '@shared/ui/markdown-renderer';

import { HAVRUTA_SUMMARY_TITLE_ID } from '@features/havruta/config/havrutaUi';
import { useFocusOnMount } from '@features/havruta/model/hooks/useFocusOnMount';
import type { HavrutaVerdict } from '@features/havruta/model/types/havruta';
import { HavrutaVerdictBadge } from '@features/havruta/ui/HavrutaVerdictBadge';

interface HavrutaSummaryResultProps {
  summary: string;
  verdict: HavrutaVerdict | null;
  children: ReactNode;
}

export function HavrutaSummaryResult({ summary, verdict, children }: HavrutaSummaryResultProps) {
  const sectionRef = useFocusOnMount<HTMLElement>();

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-labelledby={HAVRUTA_SUMMARY_TITLE_ID}
      className={cn(
        'flex min-h-0 flex-1 flex-col gap-3 rounded-xl border border-border/60 bg-muted/30 p-4 outline-none',
        CHAT_ENTER_CLASS,
      )}
    >
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <h3 id={HAVRUTA_SUMMARY_TITLE_ID} className="text-sm font-semibold">
          하브루타 정리
        </h3>
        <HavrutaVerdictBadge verdict={verdict} />
      </div>
      <div
        role="region"
        tabIndex={0}
        aria-label="정리 내용"
        className={cn(
          'min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
          chatMarkdownStyles.markdown,
        )}
      >
        <MarkdownRenderer content={summary} />
      </div>
      <div className="shrink-0">{children}</div>
    </section>
  );
}
