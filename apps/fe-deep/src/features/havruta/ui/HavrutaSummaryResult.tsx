'use client';

import type { ReactNode } from 'react';

import { cn } from '@shared/lib/cn';
import { MarkdownRenderer } from '@shared/ui/markdown-renderer';

import { HAVRUTA_ENTER_CLASS, HAVRUTA_SUMMARY_TITLE_ID } from '@features/havruta/config/havrutaUi';
import { useFocusOnMount } from '@features/havruta/model/hooks/useFocusOnMount';
import type { HavrutaVerdict } from '@features/havruta/model/types/havruta';
import styles from '@features/havruta/styles/havrutaMarkdown.module.css';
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
        'scroll-mt-20 space-y-4 rounded-xl border border-border/60 bg-muted/30 p-4 outline-none',
        HAVRUTA_ENTER_CLASS,
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 id={HAVRUTA_SUMMARY_TITLE_ID} className="text-sm font-semibold">
          하브루타 정리
        </h3>
        <HavrutaVerdictBadge verdict={verdict} />
      </div>
      <div className={styles.markdown}>
        <MarkdownRenderer content={summary} />
      </div>
      {children}
    </section>
  );
}
