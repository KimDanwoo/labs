import { SUMMARY_TEASER_AT, SUMMARY_TITLE } from '@views/drive/config/passport';
import { coreCount } from '@views/drive/lib/passport/passportText';
import { usePassport } from '@views/drive/model/hooks/usePassport';
import { PassportIslandSketch } from '@views/drive/ui/PassportIslandSketch';
import { PassportSummaryCard } from '@views/drive/ui/PassportSummaryCard';
import { PassportSummaryTeaser } from '@views/drive/ui/PassportSummaryTeaser';

export function PassportSummary() {
  const { progress, summary } = usePassport();
  if (!progress) return null;
  if (!summary) return null;
  if (progress.isCoreComplete) return <PassportSummaryCard summary={summary} />;
  if (progress.coreCount >= SUMMARY_TEASER_AT) return <PassportSummaryTeaser summary={summary} />;

  return (
    <aside className="passport-summary is-locked" aria-label={`${SUMMARY_TITLE}, 잠김`}>
      <strong className="passport-summary-title subhead">{SUMMARY_TITLE}</strong>
      <p>핵심 도장 네 개를 모으면 열려요 · {coreCount(progress)}</p>
      <PassportIslandSketch />
    </aside>
  );
}
