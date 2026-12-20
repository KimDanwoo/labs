import { BLOG_URL } from '@views/drive/config/menu';
import { LineIcon } from '@views/drive/ui/LineIcon';
import { PanelHeader } from '@views/drive/ui/PanelHeader';

export function BlogModal() {
  return (
    <div className="js-modal modal blog" data-name="blog">
      <div className="panel panel-wide surface" role="dialog" aria-modal="true" aria-label="최신 글 게시판">
        <PanelHeader title="최신 글 게시판" />
        <ul className="js-blog-posts blog-posts" />
        <a className="btn btn-primary" href={BLOG_URL} target="_blank" rel="noopener noreferrer">
          블로그 전체 보기
          <LineIcon name="external" />
        </a>
      </div>
    </div>
  );
}
