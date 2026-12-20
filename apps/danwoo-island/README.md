# Danwoo Island

이전 이름은 Morning Drive(`apps/morning-drive`)다. 2026-11-13 포크 이식과 함께 이름을 바꿨다.

Bruno Simon의 `folio-2025`(MIT)를 포크한 3D 자유 주행 월드. Next.js 16 앱 안에서 원본 엔진을 그대로 돌리고, 화면의 HTML UI는 React 컴포넌트로 렌더한다.

```sh
pnpm --filter danwoo-island dev --port 3000
pnpm --filter danwoo-island build
pnpm --filter danwoo-island world:sync   # 월드 에셋·허브 콘텐츠만 준비
```

`dev`·`build`는 먼저 `world:sync`를 실행한다. 최초 1회는 GitHub에서 고정 커밋의 `static/`(약 200MB)을 받아 `public/world/`에 두고, 이후에는 커밋·허브 콘텐츠 해시가 같으면 건너뛴다. 쓰지 않는 원작 파일은 `scripts/worldStaticFiles.mjs`의 제외 목록으로 걸러 내고, 목록이 바뀌면 다시 동기화한다. 원본 출처·라이선스·포크 이전 패치 기록은 [upstream/README.md](./upstream/README.md).

## 구조

```
app/page.tsx                 → @views/drive
src/views/drive/
  ui/DriveView.tsx           원본 index.html 본문(메뉴·모달·터치 버튼·알림 컨테이너) + 핵심 에셋 preload
  ui/WorldBoot.tsx           effect에서 엔진을 한 번 시작(여권 알림·수첩도 클라이언트 컴포넌트)
  styles/world.css           2D 화면의 토큰(서체·색·간격·반경·그림자·움직임)과 공용 모양(.surface·.btn·.keycap·.chip·.tab·.card), 왼쪽 위 이름표·버튼·알림
  styles/panels.css          메뉴·모달(최신 글·쥬크박스·지도), passport.css 여권, circuit.css 서킷, intro.css 첫 화면
  config/lineIcons.ts        선 아이콘 경로. 지도 장소 아이콘은 도장 그림(stampMarks)의 무늬를 그대로 쓴다(ui/LineIcon, 엔진은 utilities/lineIcon)
  config/                    메뉴 섹션·조작표 데이터, worldAsset() 에셋 경로 헬퍼
  lib/bootWorld.ts           엔진 동적 import·중복 부팅 방지·분리된 DOM이면 새로고침
  lib/engine/                포크한 엔진. TS 전환 중 — 남은 .js만 ESLint 제외, 파일 camelCase·폴더 kebab-case. world가 진입점
  lib/engine/data/danwoo.ts  허브 projects·profile에서 생성(커밋하지 않음, 타입은 danwoo.d.ts)
  lib/engine/game/world/island*  열대 섬 소품·랜드마크·구조물(GLB 모델은 world-overrides/areas/island/models)
world-overrides/            world:sync가 public/world 위에 덮어쓰는 자체 에셋(섬 모델·지형·지도 등)
```

- 2D 화면은 ‘여행 수첩 — 종이와 잉크’ 한 가지다: 마루부리 400·700, 크기 여섯 개(12·13·15·18·20·28), 불투명한 종이 면 하나, 반경 6·14·999, 움직임은 아래에서 12px 올라오며 나타나는 것 하나(180ms·320ms). 값은 `styles/world.css` 맨 위 토큰에서만 정하고 다른 CSS는 토큰만 쓴다. 밤에는 엔진이 `html[data-daytime='night']`을 켜서(`paperTheme.ts`, 등이 켜지는 신호) 종이색이 어두워지고, 월드 안 라벨·터치 조이스틱도 같은 토큰을 읽는다.
- 면마다 표시 하나: 메뉴·모달·여권 수첩 종이에는 위쪽 가장자리에 코랄 가름끈(`.panel::before`), 도장은 장소마다 정해진 ±4° 기울기·고르지 않은 잉크(SVG `feTurbulence` 필터, `ui/StampInk`)·테두리를 도는 장소 이름(`ui/StampRim`, 12px). 메뉴는 탭을 바꿔도 위쪽 HUD 줄에 붙어 있고 높이(`--menu-height`)가 흔들리지 않는다. 서킷 시계·구간·결과·최고 기록 숫자는 글자마다 같은 폭 칸 가운데에 둔다(`utilities/digitBoxes.ts`, `.digit`).
- 엔진은 문서 수명과 같다. 정리(dispose) 경로가 없으므로 엔진 코드를 고친 뒤에는 브라우저를 새로고침한다.
- 1단계 이식 상태에서는 React가 마크업을 렌더하고 엔진이 그 DOM을 직접 조작한다. 해당 컴포넌트에 상태·조건부 렌더를 추가하기 전에 그 영역의 엔진 DOM 코드를 먼저 걷어낸다.
- 엔진의 에셋 상대 경로는 three 로더(`DefaultLoadingManager.setURLModifier`)와 Howler·지도·JSX에서 `worldAsset()`으로 `/world/`를 붙인다.

## 월드 내용

- 기본 차량은 코랄색 SUV. W/A/S/D·방향키로 운전, B·Ctrl로 제동, M 지도, R 가까운 복귀 지점으로. G(게임패드 R3, 모바일은 화면 세 번 탭)로 날아오르고 내려앉으며, 나는 동안 Space(△)로 오르고 B(□)로 내려간다. 날면 시점이 높이만큼 따라 올라가고 물러난다(`view.flightLift`). 출발 지점은 남서쪽 물가(`RESPAWN_POINTS.beachStart`)이고 차는 북쪽 다리(서쪽 섬의 최신 글 게시판으로 이어진다)를 본다(회전 1.85). 출발 지점 둘레의 풀밭·야자·바위·덤불·꽃은 `tools/terrain/arrivalGarden.ts`에 출발 지점 기준 좌표로 둔다(`pnpm world:terrain`으로 반영).
- 첫 화면: 자원을 다 받으면(`graphics`) 바로 안내 카드가 뜨고 그때를 준비 완료(`ready`)로 친다. 카드가 떠 있는 동안 섬을 조각 단위로 짓고(`World.populate()`가 단계마다 `scheduler.yield()`로 양보, 그동안 게임 틱은 멈추고 로딩 물결만 그린다) 셰이더를 미리 컴파일한다(`compileAsync`). 그동안 버튼은 은은하게 깜빡이며(`aria-busy`) 누른 입력은 기억했다가 준비가 끝나면 이어서 내려간다. 준비가 끝나면 물결 화면이 섬 가운데에서 바깥으로 걷히며 섬 전체가 보이고(`reveal.ts`, 이때 `danwoo-island:revealed` 표시), 화면 아래 버튼·Enter·Space·방향키·W/D·게임패드 ×(A)·탭으로 출발하면 섬이 34°쯤 돌아가며 출발 지점까지 내려가고, 마지막 1.2초 동안 운전 시점의 기울기로 내려앉는다(첫 방문 5.5초, 다시 온 방문 2.2초·17°, 움직임 줄이기에서는 색 전환). 차는 내려가는 동안 1.5m 위에 떠 있다가 도착 직전에 떨어지고, 바퀴가 세게 닿으면 바닥 먼지가 둥글게 인다(`Trail.splash`). 내려가는 중에 한 번 더 누르면 바로 도착한다. 운전·여권 알림·첫 방문 안내는 도착하는 순간(`World.finishIntro()`와 `wandering` 필터)에 시작한다.
- 프로젝트 전시·Lab 입구·경력(이력서)·소셜 표지판은 허브의 프로젝트 목록·링크에서 빌드 시 동기화한다. 허브 데이터를 바꾸면 `world:sync`가 다시 생성한다.
- 섬 여권: 출발점을 뺀 지도 장소 12곳(`islandPlaces.ts`의 `STAMP_PLACES`)에 도장 칸이 있다. 규칙은 하나다 — 차가 그 장소의 표식 반경 안에 들어오면 찍힌다. 표식은 장소가 이름 붙인 상호작용 점(`pointText`, 표시 이름이 허브 데이터에서 오는 소셜은 `pointKey`, 반경 3.2)이고, 점이 없는 곳은 볼거리 자리(`landmark`: 폭포 앞, 비치볼 경기장, 썰물 섬)다. 서킷을 달리는 동안, 물결 전환이 화면을 덮은 동안, 지도를 편 동안에는 찍히지 않고 화면이 걷힌 뒤에 찍힌다. 개발 서버에서는 표식을 찾지 못한 도장 장소가 있으면 시작할 때 오류를 낸다. 프로젝트·소개·최신 글·Lab은 핵심 도장이고, 넷을 모으면 지도 안 여권 수첩에 ‘3분 요약’(허브의 소개 키워드·소개 두 줄, 프로젝트 여덟 개의 썸네일·한 줄 설명·작업 범위·링크, 최신 글 세 개, 이력서·GitHub·Lab 링크)이 열리고, 둘을 모으면 미리 보기가 먼저 보인다. 다 모으면 ‘여권 잉크’ 도색(종이색 차체에 모은 도장이 잉크로 찍힌다, `world/passportInk.ts`)이 열리고, 설정의 초기화 › 도장 지우기로 비운다.
- 저장: 도장은 localStorage `danwoo-island-passport`(`{ version: 2, stamps: { 장소: 찍은 시각 } }`, v1 이름 목록은 날짜 없는 도장으로 읽는다)에 두고, 쓸 때마다 저장된 값과 합치며 `storage` 이벤트로 다른 탭과 맞춘다. 첫 방문 안내는 `danwoo-island-guide`(`{ version: 2, seen }`).
- 여권 UI는 React가 그린다(`ui/StampToast`, `ui/MapPassport`·`Passport*`). 엔진은 `model/store/passportStore.ts` 하나로만 알린다(도장·진행·알림·요약). 도장 그림은 `config/stampMarks.ts`의 테두리·무늬 경로에서 만들고, 기울기·잉크 세기·잉크 무늬·완주 쪽의 흩어진 자리는 장소 이름으로 정해진다(`lib/passport/stampLook.ts`). 도장 칸을 다 모으면 알림 뒤 지도가 열리며 수첩 마지막 장(`ui/PassportFinale`: 겹쳐 찍힌 도장 전부, 완주한 날, 서명 줄, 열린 ‘여권 잉크’)이 펼쳐지고, 그 뒤로도 수첩은 이 장에서 열린다.
- 알림 자리: 도장은 화면 위(React), 첫 방문 안내·“조금 더 가까이”는 아래(`.js-hints`), 곡 알림은 왼쪽 위 로고 아래 꼬리표(`.js-notifications`). 서킷을 달리는 동안에는 두 알림 자리 모두 쉬고 끝난 뒤에 이어서 뜬다. 곡 알림은 곡이 바뀔 때 한 번만 뜬다.
- 첫 방문 안내: 운전 → 가까운 핵심 장소(차 앞쪽에 있는 곳 먼저, `guideRules.ts`의 `pickGuideTarget`) → 지도 순서다. 가리키는 곳이 화면 밖이면 차 둘레에 방향 화살표가 뜨고(`screenArrow.ts`, 서킷 화살표와 같은 계산), 안내는 Enter를 눌러 보거나 한참 다른 데로 갈 때까지 남는다.
- 달릴 때 뒷바퀴에서 먼지가 인다(`trails.ts`). 지형 텍스처로 바닥을 가려(`trailSurface.ts`) 모래는 모래 먼지, 풀밭은 흙과 풀 조각, 얕은 물은 흰 물보라가 되고 부스트에서 가장 짙다. 바퀴·바람개비 안테나는 코드로 만든다(`world/islandWheels.ts`, `world/vehicleWheels.ts`). 코나미 코드는 차 둘레에 비치볼 열두 개와 색종이를 터뜨린다(`konamiCode.ts`, 14초 뒤 사라짐).
- 썰물 섬(`world/ebbIslet.ts`): 출발점 서쪽 샤워장 옆 빨간 밸브를 돌리면 시점이 섬으로 넘어가고 바다에서 모래길이 솟아(움직이는 물리 판) 서쪽의 눈 덮인 등대 섬(`world/snowIslet.ts`)까지 이어진다. 다시 돌리면 길이 가라앉는다. 섬은 늘 물 위에 있어 지도로 바로 갈 수도 있다. 샤워장 아래를 지나면 물이 쏟아진다(`world/showerWater.ts`). 밸브·샤워장·길 어귀의 소품은 지형 빌드가 뽑은 뒤 비운다(`tools/terrain/scatter.ts`).
- 서버 연결·방명록·업적·순위 저장은 제거했다. 서킷 주행 시간·재도전과 로컬 장난감 반응은 유지한다.
- 서킷은 물리가 나아간 시간으로 기록을 잰다(프레임이 느려도 같은 기록). 체크포인트·결승선 통과 시점은 직전 프레임과 지금 위치 사이를 보간해 구하고, 기록은 밀리초로 한 번 반올림해 `mm:ss.mmm`으로 쓴다. 최고 기록·구간 시간·유령 주행(10Hz, 최대 180초)은 localStorage `danwoo-island:circuit-best:v1` 하나에 저장하고, 읽을 때 범위(기록 10초~1시간, 구간·유령 좌표)를 검사한다. 메뉴 서킷 탭의 '기록 지우기'(두 번 눌러 확인)로 지운다. 달리는 중 R(게임패드 SELECT, 터치는 화면 아래 버튼)은 짧게 누르면 지난 체크포인트로, 1초 누르면 화면 전환 없이 출발선에서 짧은 신호 한 번으로 다시 시작한다. 메뉴나 모달이 열려 있는 동안에는 시계·유령·차·출발 신호가 함께 멈춘다. 상태는 `pending → starting → counting → running → ending` 순서로만 넘어가고(`circuitRaceState.ts`), 그 밖의 동작은 무시한다.
- 시점은 차를 높은 데서 내려다보는 고정 각도다(`view/viewConfig.ts`: 방위 π/4, 화각 40°, 기본 거리 18, 휠·핀치로 8.5~약 21). 차의 방향을 따라 돌지 않는다. 화면은 따라가는 지연을 속도만큼 메우고 달리는 쪽으로 최대 2만큼 앞서가서, 부스트 중에도 차가 가운데나 조금 뒤에 있다(움직임 줄이기에서는 차를 그대로 따라간다). 시점이 받는 차 속도(`focusPoint.trackedVelocity`)는 `vehicle.speed`가 `deltaScaled`로 나눈 값이라 실제 속도를 시간 배율 2로 나눈 절반이다. 지금 화면 느낌이 이 값에 맞춰져 있어 바꾸지 않고, `view/__tests__/cameraLeadPin.test.ts`가 그 결과(실제 속도 10·20·40에서 화면 중심이 차보다 0.54·1.08·0.16 앞)를 고정한다. 구역(`zoneBounding`) 안에서 천천히 움직이면 구역 중심과 화면 위쪽으로 시점을 당기고 한 단계 물러나 차와 전시물을 함께 담는다(`view/areaFraming.ts`, 서킷 주행 중·빠를 때는 끈다). 라벨 방향·빗줄기 기울기는 이 방위 상수에서 계산한다. 원작의 미니어처 흐림은 없고 화면 가장자리만 살짝 어둡다(`rendering.ts`).
- 카메라와 차 사이를 가리는 것은 흩뿌려 비운다(`world/vehicleSeeThrough.ts`). 나무는 잎 전체가 한 번에 옅어지고(수관 중심이 카메라→차 선에 가까울수록) 줄기는 남는다. 건물·소품(`hasSeeThrough`)은 차 바로 앞을 가린 부분만 비운다. 차보다 화면 위쪽에 있는 것은 건드리지 않는다.
- 품질은 데스크톱 높음, 휴대폰·태블릿 낮음으로 시작한다. 높음에서 40fps 아래가 3초 이어지면 낮추고, 그 뒤 20초 동안 여유가 있으면 다시 높인다(두 번째로 낮아지면 그대로 둔다). 탭이 가려져 프레임이 0.5초 넘게 벌어진 동안과 그 뒤 3초, 처음 8초는 재지 않는다. 섬 전체를 보는 동안(첫 화면·지도)과 그 뒤 3초도 재지 않는다. 설정의 자동·높음·낮음에서 높음·낮음을 고르면 자동으로 바꾸지 않고, 자동으로 돌리면 기기 기본 품질에서 다시 잰다(`quality.ts`). 낮음은 휴대폰 화면의 픽셀 한도(90만)와 배율(1.25)도 낮춘다(`viewport.ts`). 첫 화면 자원·섬 자원·글꼴·물리 엔진은 렌더러를 준비하는 동안 함께 받는다(`game.ts`).
- 작은 화면/터치 기기는 DPR 최대 1.5·150만 픽셀, 데스크톱은 DPR 최대 2·400만 픽셀로 렌더한다. MSAA는 렌더 배율이 1.25 미만일 때만 켠다(`rendering.ts`).
- 섬 전체를 보는 동안(첫 화면·내려오는 중·지도)에는 그 높이에서 한 점보다 작게 보이는 것을 그리지 않는다(`view/overviewLod.ts`: 높음 1.5픽셀, 낮음 6픽셀 미만). 나무·덤불·물가 바위는 칸별 메시 대신 섬 전체를 한 번에 그리는 인스턴스로 바꿔 그린다(`world/islandWideSwap.ts`).
- 그림자 맵 크기는 시작할 때의 품질로 정하고 바꾸지 않는다. 크기를 바꾸면 three가 깊이 텍스처를 지웠다 다시 만드는데, 그 사이에 만든 바인드 그룹이 지워진 텍스처를 들고 다른 장소에서 제출되는 오류(`Destroyed texture "ShadowDepthTexture"`)가 났다. 낮은 품질은 블룸을 끄고 장면 한 패스와 마무리만 그린다(`rendering.ts`).
- 그림자 패스: 움직이지 않는 단순 재질의 그림자는 칸(차·움직이는 몸체는 그 몸체)마다 그림자 전용 메시 하나로 합친다(`world/shadowMerge.ts`, `SHADOW_ONLY_LAYER`). 합친 것 중 하나라도 움직이거나 숨거나 재질이 바뀌면 다음 프레임에 그 칸을 다시 합치고 움직인 것은 따로 그린다. 그림자가 화면에 닿을 수 없는 것(빛 방향으로 바닥까지 늘인 캡슐이 시야 밖)은 그림자 패스에서 건너뛴다(`shadowReach.ts`).
- 섬 전체를 보는 동안에는 그림자를 매 프레임 다시 그리지 않고, 해나 시점이 1만큼 움직였을 때만 다시 그린다(`lighting.ts`). 내려오는 동안에는 그림자 범위를 카메라 높이에 맞춰 줄이고 마지막 30%부터 매 프레임 그려, 착지 순간 그림자·풀·안개가 한 프레임에 바뀌지 않게 한다(풀은 같은 구간에서 자라 나오고, 보이는 영역은 착지 직전에 바꾼다).
- 매 프레임 바뀌는 전역 유니폼(시간·빛·안개·차 위치)은 `frameUniforms.ts` 한 곳에서 만들어 렌더 그룹으로 공유한다. 새 전역 유니폼은 `uniform(...).setGroup(renderGroup)`으로 만든다.
- 물리 몸체가 있는 오브젝트의 모델은 월드를 채운 뒤 행렬을 고정한다(`Objects.freezeVisuals`). 고정되는 것은 움직이지 않는 몸체(`fixed`)의 모델 전체와, 움직이는 몸체의 모델 아래 자식들이다. 움직이는 몸체의 모델 자체(상자·공·쿠키 같은 인스턴스 기준점 포함)는 고정하지 않아서 리셋·숨기기 같은 코드가 위치·크기를 바꿔도 그대로 반영된다. 고정된 것을 코드로 옮기면 `updateMatrix()`를 부르거나 `matrixAutoUpdate`를 다시 켠다. 개발 서버에서는 빠뜨리면 오류로 알린다.
- `/work`는 `/`로 이동한다.
- 밤·해질녘·새벽은 `cycles/dayCycles.ts`의 키프레임이 정한다(빛·그림자·안개 색과 `lampGlow`·`plankton`·`seaShade`·`glintColor`). 등불·가로등·게시판·모닥불 자리의 빛과 차 전조등·후미등은 실제 광원이 아니라 `localLights.ts`가 보이는 영역에서 가까운 것만 골라(high 8개, low 4개) 유니폼으로 넘기고 공용 재질이 셰이더에서 더한다. 등은 `lampGlow`가 0.3을 넘으면 켜지고, 고정 광원 자리는 `localLightsConfig.ts`의 `PLACE_LIGHTS`에 둔다. 밤에는 물가에 야광 플랑크톤이 빛나고 차가 물을 지나가면 잠깐 더 밝아진다(`world/shoreGlow.ts`).
- 땅은 지형 텍스처(r 포장, g 풀, b 수심) 위에 셰이더로 그린다(`world/groundNodes.ts`): 풀밭 세 가지 톤과 또렷한 풀·모래 경계, 모래 물결·젖은 물가·조개. 풀 포기(`world/grass.ts`)는 시작할 때 지형 텍스처의 풀 칸에만 0.42m 간격으로 심는다(`world/grassField.ts`, 16m 칸마다 인스턴스 한 묶음). 무성함 무늬(`lushness`)가 빽빽한 덤불과 성긴 곳을 나누고, 풀·모래 경계에는 낮은 포기가 띠처럼 둘러선다. 포기 뿌리 색은 그 자리의 땅색(`turfColor`)이고 잎 끝만 밝아지며, 땅은 같은 무늬로 덤불 밑을 살짝 어둡게 한다. 보이는 영역 안의 칸만 그리고, 낮은 품질은 같은 포기의 앞쪽 일부를 잎 세 장으로 그리며 품질이 바뀌면 1.2초에 걸쳐 바뀐다. 바퀴 자국에서는 눕는다. 출발 지점 둘레의 고사리·몬스테라는 `islandScatter`의 `ferns`·`monsteras`로 종을 정해 심는다. 덤불은 트랙 포장 밖에만 심고(`world/layout/plantingRoom.ts`) 나무와 같은 32m 칸(`world/cullCells.ts`)마다 세 종을 미리 자리에 구워 메시 하나로 그린다(종은 정점의 `kind`가 고른다). 화면 밖 칸은 그리지 않는다(낮은 품질에서는 그림자도 드리우지 않는다). 나무는 높은 시점에서 보이지 않는 잎 밑면을 덜어 낸 지오메트리를 쓴다(`world/treeLod.ts`, 낮은 품질은 더 많이). 월드 3D 색은 `world/islandMaterials.ts`의 `ISLAND_COLORS`에 이름을 붙여 둔다. 꽃잎은 플루메리아 나무 둘레에만 떨어져 쌓인다.

## 새 구역 추가

1. 모델: `areas/areas*.glb` 최상위 자식 이름을 구역 이름으로 시작한다(예: `bowling…`). 이름 접두사가 맞는 구역은 모두 만들어진다.
2. 클래스: `world/areas/<name>Area.ts`에 `Area`를 상속한다. 매 프레임 일은 `update()`를 덮어쓰면 `TICK_ORDER.area` 순서로 돈다. 모델에 `zoneFrustum` 참조가 있으면 화면에 보일 때만 돈다.
3. 등록: `world/areas/areas.ts`의 `AreaTypes`와 `AREA_BUILDERS`에 한 줄씩 추가한다.
4. 이동 지점: `respawns/respawnsReferences*.glb` 최상위에 `respawn<Name>` 오브젝트를 두거나(`respawnNewArea` → `newArea`) `respawns.ts`의 `EXTRA_RESPAWNS`에 좌표를 넣는다. 지도 항목의 `respawnName`이 여기 없으면 지도를 열 때 오류가 난다.
5. 지도: `islandPlaces.ts`의 `ISLAND_PLACES`에 항목을 넣는다. 도장 장소면 `pointText`(주 상호작용 점의 라벨)나 `landmark`, 수첩에 적을 `highlight` 한 줄, `config/stampMarks.ts`의 도장 그림을 함께 넣는다(빠지면 `passportLook.test.ts`가 실패한다).
6. 상호작용: `this.game.interactivePoints.create({ position, text, onInteract })`. 숨겨지지 않은 점 중 가장 가까운 점 하나만 반응한다. 6 안으로 다가가면 라벨이 먼저 열리고, 2.5 안에서 Enter가 닿는다(`pointProximity.ts`). 충돌체에 막혀 2.5까지 못 가는 점은 `reach`로 반경을 넓힌다(지도판 3.9). 라벨만 열린 거리에서 Enter를 누르면 아래에 “조금 더 가까이”가 뜬다. 지도·R 복귀는 모두 물결 전환으로 화면을 덮은 뒤 차를 옮기고, 도착하는 자리는 그 장소의 표식 앞 1.8이며 표식을 바라본다(`respawnAim.ts`). 표식 너머가 바로 물이거나 소품이 놓여 있으면 장소 데이터의 `approach`(다가가는 방향)·`standoff`(거리)로 자리를 옮긴다.
7. 별도 프레임 갱신이 필요하면 `tickOrder.ts` 표에 실행 순서를 정해 넣는다.

## 검증

루트 `pnpm lint`, `pnpm typecheck`, `pnpm test`와 `pnpm --filter danwoo-island build`. 자동 테스트는 엔진의 순수 로직(갱신 순서·클릭 판정·근접 선택·구역 매칭·지도 맞춤 등)과 에셋 경로 헬퍼를 다룬다. 주행·메뉴·지도·오디오·터치 흐름은 GPU 브라우저에서 확인한다.

개발 서버(`NODE_ENV=development`)에서는 `window.__islandProbe`가 열린다. 엔진 내부 이름이 바뀌어도 화면 비교 스크립트가 그대로 돌도록 둔 고정 창구다.

- `freezeDay(progress)`: 낮밤·계절을 즉시 고정한다. 낮 0.15~0.25, 해질녘 0.56, 밤 0.64~0.82, 새벽 0.92.
- `moveTo(place)`: 차를 그 장소의 도착 자리(지도 이동과 같은 자리)로 옮긴다(`beachStart`, `projects`, `circuit` 등).
- `teleport(x, z, rotation)`: 차를 임의의 자리·방향에 놓는다.
- `areas()`: 시점을 당기는 구역의 중심과 반경을 반환한다.
- `places()`: 지도 장소마다 도착 자리·방향, 표식 자리와 거기까지의 거리, 도장 반경을 반환한다.
- `points()`: 보이는 상호작용 점의 라벨과 자리를 반환한다. `activePoint()`: 지금 Enter가 닿는 점의 라벨(없으면 null).
- `press(key)` / `release(key)`: 입력 키를 누르고 뗀다(`Keyboard.ArrowUp` 형식).
- `snapshot()`: 경과 시간, 차 위치·회전·속도, 카메라 위치, 그려지는 영역(반경·안개 거리), 품질 단계, 시점(거리·확대값·중심·구역 당김)을 반환한다.
- `setQuality('high' | 'low')`: 품질 단계를 고정한다(느린 환경에서 자동으로 낮아지는 것을 막을 때).
- `frameCost()`: 몇 프레임을 재서 프레임당 드로콜·삼각형·렌더 패스 수와 `writeBuffer` 호출 수(WebGPU가 아니면 null)를 반환한다.
- `circuitStart()` / `circuit()`: 서킷 주행을 시작하고(달리는 중이면 빠른 다시 시작), 상태·일시정지 여부·주행 시간·통과한 체크포인트 수·최고 기록·다음 체크포인트 좌표를 반환한다.

빌드(production)에는 노출되지 않는다.

## 성능 예산

- 크기 단위는 모두 MB = 10⁶ 바이트(브라우저 개발자 도구와 같은 단위)다.
- `pnpm test`는 에셋만 잰다(브라우저·빌드 없이, 로컬 `.next` 유무와 상관없이 같은 결과). 자원 목록(`gameResources.ts`)·서체·Draco 디코더·포트폴리오 이미지(`danwoo/*.webp` 전부)·파비콘·첫 화면 로고·바로 불러오는 소리(`audioConfig.ts`의 `EAGER_SOUNDS`)·출발 직후 한가할 때 불러오는 소리(`IDLE_SOUNDS`)·첫 곡의 파일 크기를 더해 JS 몫(1.65MB)을 뺀 한도와 비교한다. JS까지 넣은 전체 한도(준비 완료까지 4.7MB, 도착 뒤 10초까지 8.3MB, JS gzip 1.65MB — 측정값 + 약 10%)는 `pnpm build` 뒤 `pnpm perf:budget`으로 확인한다. 운영 빌드(`.next/BUILD_ID`)가 없으면 실패하고, 에셋만 보려면 `pnpm perf:budget --assets-only`. 포트폴리오 이미지는 처음엔 일부만 받으므로 이 값은 위쪽 어림이다.
- 실제 불러오기는 `pnpm build && pnpm start` 뒤 Chrome을 임시 프로필로 열고(아래 `perf:walk`와 같은 방법) `pnpm perf:load --url http://localhost:3000/ --cdp http://localhost:9222`로 잰다(선택, CI에 넣지 않음). 캐시를 끄고 CPU 4배 느리게(`--cpu`) 열어 준비 완료(카드)·섬이 보이는 시각, 가장 긴 작업, 섬이 보인 뒤 새로 만든 파이프라인 수(0이어야 함), 준비 완료·도착 10초 뒤·첫 1분까지 받은 바이트를 `LOAD_LIMITS`와 비교한다.
- 드로콜·삼각형은 GPU가 있어야 해서 기본 테스트에 넣지 않는다. 개발 서버를 띄우고 Chrome을 평소 프로필과 분리된 임시 프로필로 연 뒤(`--remote-debugging-port=9222 --user-data-dir="$(mktemp -d)"`. 디버깅 포트는 그 브라우저의 쿠키·세션을 로컬의 다른 프로세스에도 열어 주므로 평소 프로필로 열지 않는다) `pnpm perf:walk`(`--url`, `--cdp`로 주소 변경)를 돌리면 날씨를 맑게, 시간을 낮·밤으로 고정한 채 전체 조망, 모든 장소 × 낮·밤 × 품질 두 단계, 지도, 서킷 주행 줄을 돌며 한도(주행 높음 180콜·60만, 낮음 150콜·40만, 조망 450콜·120만 삼각형)와 비교한다. 패스 수는 실제 `beginRenderPass`·`beginComputePass` 호출을 센다. 이미 넘은 줄은 `scripts/perfWalk.baseline.json`(`pnpm perf:walk --write-baseline`으로 갱신)에 적어 두고, 그 값보다 5% 넘게 나빠진 줄만 실패로 본다.
- 소리는 필요할 때 불러온다. 바로 불러오는 것은 `EAGER_SOUNDS`(차·충돌·기본 조작음)이고, 가끔 한 번씩 나는 작은 소리(`IDLE_SOUNDS`: 새·부엉이·닭·늑대, 합쳐 약 140KB)는 출발한 뒤 그다음 순서로 한가할 때 불러와 첫 소리가 늦지 않게 한다. 날씨·장소 소리는 `LAZY_SOUND_RULES`의 조건이 참이 되면(비가 들리기 전, 서킷에 다가갈 때 등) 미리 불러오고, 지도로 이동할 때는 물결이 덮이기 시작할 때 도착지 기준으로 같은 조건과 들리는 거리를 따져 미리 불러온다(`Audio.preloadAround`). 천둥은 구름·전기·습도가 모두 생기는 순간 불러오고, 벼락 확률이 그 셋의 곱이라 처음엔 거의 0이어서 대개 첫 천둥 전에 받아진다. 첫 곡은 섬이 보이면(데이터 절약 모드가 아니면) 한가할 때 길이 정보만 받고(`preload = 'metadata'`), 출발해 재생할 때 스트리밍으로 받는다. 거리로 줄어드는 반복음은 들리는 거리 15 앞에서 시작한다. 새 소리가 처음부터 필요하면 `preload: true`를 주거나 목록에 경로를 넣는다.
- 텍스처는 PNG·WebP만 쓴다(KTX2·basis 트랜스코더 없음, CSP에 `'unsafe-eval'` 없음). 원작의 basis 텍스처 GLB는 `node tools/replaceBasisTextures.mjs <basis.glb> <png.glb> <out.glb>`로 바꿔 `world-overrides/`에 둔다.
