interface PassportKeywordsProps {
  keywords: readonly string[];
}

export function PassportKeywords({ keywords }: PassportKeywordsProps) {
  return <p className="passport-keywords">{keywords.join(' · ')}</p>;
}
