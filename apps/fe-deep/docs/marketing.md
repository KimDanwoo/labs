# 프딥 검색 노출 운영안

검색엔진 등록과 사이트 내부 SEO만 진행한다. 외부 채널에 콘텐츠를 게시하지 않고 유료 캠페인도 집행하지 않는다.

## 검색 등록

- Google Search Console: `https://fe-deep.danwoo.dev/` 속성의 `/sitemap.xml`은 읽기 성공. 홈 재색인 요청 접수. 로컬 SEO 변경을 배포한 뒤 사이트맵에 가이드 6개가 실제로 노출되는지 확인하고 레퍼런스와 첫 가이드 URL을 검사한다. 같은 URL을 반복 제출하지 않는다.
- Naver Search Advisor: 운영 홈 `<head>`의 소유확인 메타 태그를 확인한 후 HTML 태그 방식으로 인증하고 `https://fe-deep.danwoo.dev/sitemap.xml`을 제출한다. 필요하면 홈과 대표 가이드 하나의 수집을 요청한다.
- Bing Webmaster Tools: 승인된 계정으로 로그인 후 Google Search Console에서 프딥 속성만 가져온다. 사이트맵 가져오기가 안 됐으면 별도로 제출한다.

## 검색 의도와 랜딩

| 먼저 검증할 검색 의도 | 랜딩 | 후보 검색어 |
| --- | --- | --- |
| 기술 면접 준비 | `/reference` | 프론트엔드 기술 면접 질문, 프론트엔드 CS 면접 |
| 비동기 실행 순서 | `/guides/javascript-event-loop` | 자바스크립트 이벤트 루프, 마이크로태스크 실행 순서 |
| 화면 렌더링 기본기 | `/guides/browser-rendering` | 브라우저 렌더링 과정, critical rendering path |
| React 훅 비교 | `/guides/react-usememo-usecallback` | useMemo useCallback 차이, React 메모이제이션 |
| 실전 반복 연습 | `/learn` | 프론트엔드 인출 학습, 기술 면접 연습 |

검색량과 예상 순위는 확인되지 않았다. 카테고리별 Google 실적에서 실제 검색어를 확인한 뒤 추가 가이드를 고른다.

## 측정과 개인정보

- 배포 직후 HTTP 200, canonical, sitemap, Naver 태그, 검색봇 원문을 확인한다. 이후 첫 2주간 Search Console에서 매주 `색인된 URL`, `노출`, `클릭`, `검색어`, `랜딩 페이지`를 기록한다. 첫 28일은 절대 수치보다 데이터와 색인 흐름 확인에 집중한다.
- 현재 개인정보 처리방침은 비로그인 이용자의 개인정보를 수집하지 않는다고 명시한다. 별도 분석 태그를 설치하지 않고 검색엔진 관리자 보고서만 사용한다.
