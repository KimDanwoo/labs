import { SUMMARY_TITLE } from '@views/drive/config/passport';
import type { PassportSummary } from '@views/drive/model/store/passportStore';
import { LineIcon } from '@views/drive/ui/LineIcon';
import { PassportKeywords } from '@views/drive/ui/PassportKeywords';
import { PassportPosts } from '@views/drive/ui/PassportPosts';
import { PassportProject } from '@views/drive/ui/PassportProject';

interface PassportSummaryCardProps {
  summary: PassportSummary;
}

export function PassportSummaryCard({ summary }: PassportSummaryCardProps) {
  return (
    <aside className="passport-summary" aria-label={SUMMARY_TITLE}>
      <strong className="passport-summary-title subhead">{SUMMARY_TITLE}</strong>
      <PassportKeywords keywords={summary.keywords} />
      {summary.lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
      <h4 className="passport-summary-heading label">프로젝트 {summary.projects.length}개</h4>
      <ul className="passport-projects">
        {summary.projects.map((project) => (
          <PassportProject key={project.url} project={project} />
        ))}
      </ul>
      <PassportPosts />
      <nav className="passport-summary-links" aria-label="바로 가기">
        {summary.links.map(({ label, url }) => (
          <a key={label} className="btn" href={url} target="_blank" rel="noopener noreferrer">
            {label}
            <LineIcon name="external" />
          </a>
        ))}
      </nav>
    </aside>
  );
}
