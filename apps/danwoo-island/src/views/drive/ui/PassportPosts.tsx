import { SUMMARY_POST_COUNT } from '@views/drive/config/passport';
import { usePassport } from '@views/drive/model/hooks/usePassport';

export function PassportPosts() {
  const { posts, renderPost } = usePassport();
  const latest = posts.slice(0, SUMMARY_POST_COUNT);
  if (!renderPost) return null;
  if (latest.length === 0) return null;

  return (
    <>
      <h4 className="passport-summary-heading label">최신 글</h4>
      <ul className="passport-posts" ref={(list) => list?.replaceChildren(...latest.map(renderPost))} />
    </>
  );
}
