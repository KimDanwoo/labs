import { ORIGIN_URL } from '@views/drive/config/menu';

export function HomeContent() {
  return (
    <>
      <h2 className="panel-title">Danwoo Island</h2>
      <p>바다 한가운데 작은 섬에 잘 왔어요. 차를 몰고 천천히 둘러봐요.</p>
      <p>
        물가에 떠밀려 온 유리병에는 만든 프로젝트가, 등대의 항해일지에는 지나온 일이 적혀 있어요. 동쪽 해안 서킷에서
        기록을 재고, 게시판에서 블로그 새 글을 읽고, Danwoo Lab에 들르고, 쥬크박스로 음악을 골라요.
      </p>
      <p className="for-keys">방향키로 달리다가 가까이 가서 Enter를 누르면 열려요.</p>
      <p className="for-touch">화면을 끌어 달리다가 가까이 가서 확인 버튼을 누르면 열려요.</p>
      <p>
        원작은 Bruno Simon의{' '}
        <a href={ORIGIN_URL} target="_blank" rel="noopener noreferrer">
          folio-2025
        </a>
        (MIT)예요.
      </p>
    </>
  );
}
