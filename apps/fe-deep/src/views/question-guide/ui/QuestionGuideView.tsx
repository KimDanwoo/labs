import { categoryHref } from '@entities/question';
import { MarkdownRenderer } from '@shared/ui/markdown-renderer';
import { PageContainer } from '@shared/ui/PageContainer';
import { PageTitle } from '@shared/ui/PageTitle';
import Link from 'next/link';

import { loadQuestionGuide, type GuidePageProps } from '@views/question-guide/model/server/guideRoute';
import { GuideFollowUps } from '@views/question-guide/ui/GuideFollowUps';
import { GuideRelatedLinks } from '@views/question-guide/ui/GuideRelatedLinks';

export async function QuestionGuideView({ params }: GuidePageProps) {
  const { guide, category, question, related } = await loadQuestionGuide((await params).topic);

  return (
    <PageContainer width="document">
      <article className="space-y-6">
        <Link href={categoryHref(category.slug)} className="text-sm text-muted-foreground underline">
          {category.title} 레퍼런스
        </Link>
        <header className="space-y-3">
          <PageTitle>{guide.title}</PageTitle>
          <p className="text-muted-foreground">{guide.description}</p>
        </header>
        <MarkdownRenderer content={question.answer} />
        <GuideFollowUps followUps={question.follow_ups} />
        <GuideRelatedLinks related={related} />
        <p className="border-t pt-5">
          <Link href="/learn" className="font-semibold text-primary underline underline-offset-4">
            프론트엔드 면접 질문 직접 연습하기
          </Link>
        </p>
      </article>
    </PageContainer>
  );
}
