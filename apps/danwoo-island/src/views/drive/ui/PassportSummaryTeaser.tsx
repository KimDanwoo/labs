import { SUMMARY_TITLE } from '@views/drive/config/passport';
import { coreCount } from '@views/drive/lib/passport/passportText';
import { usePassport } from '@views/drive/model/hooks/usePassport';
import type { PassportSummary } from '@views/drive/model/store/passportStore';
import { PassportIslandSketch } from '@views/drive/ui/PassportIslandSketch';
import { PassportKeywords } from '@views/drive/ui/PassportKeywords';

interface PassportSummaryTeaserProps {
  summary: PassportSummary;
}

export function PassportSummaryTeaser({ summary }: PassportSummaryTeaserProps) {
  const { progress } = usePassport();
  if (!progress) return null;

  return (
    <aside className="passport-summary is-locked" aria-label={`${SUMMARY_TITLE}, 미리 보기`}>
      <strong className="passport-summary-title subhead">{SUMMARY_TITLE} · 미리 보기</strong>
      <PassportKeywords keywords={summary.keywords} />
      <p className="passport-teaser-projects">{summary.projects.map(({ title }) => title).join(' · ')}</p>
      <p>핵심 도장 네 개를 모으면 프로젝트 설명·최신 글·이력서까지 한 장으로 열려요 · {coreCount(progress)}</p>
      <PassportIslandSketch />
    </aside>
  );
}
