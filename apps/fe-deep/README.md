# 프딥 — 프론트엔드, 딥하게 알자

> 프론트엔드 기술면접을 체계적으로 준비할 수 있는 학습 플랫폼

## Overview

프론트엔드 기술면접에 필요한 핵심 개념을 레퍼런스, 플래시카드, 검색으로 제공한다. 서버·DB·로그인 없이 동작한다. 문제는 레포의 마크다운 파일이 원본이고, 학습 진도와 북마크는 브라우저(localStorage)에만 저장한다.

## Tech Stack

| 영역      | 기술                                         |
| --------- | -------------------------------------------- |
| Framework | Next.js 16 (App Router)                      |
| Language  | TypeScript                                   |
| Styling   | Tailwind CSS, shadcn/ui, Radix UI            |
| Content   | 마크다운 + YAML frontmatter (`content/`)     |
| Animation | Framer Motion                                |
| Markdown  | react-markdown, rehype-highlight, remark-gfm |
| Deploy    | Vercel (모든 화면 정적 생성)                 |

## 문제 관리

문제는 `content/questions/`에서 관리한다. 빌드할 때 읽어서 화면을 정적으로 만들고, 브라우저 화면(학습·검색·마이페이지)은 같은 데이터를 정적 JSON(`/api/questions`)으로 받는다.

```
content/questions/
├── categories.yml        # 카테고리 목록 — 나열 순서가 화면 순서
└── <카테고리 slug>/
    ├── 001.md            # 파일 이름 번호가 카테고리 안 순서
    └── 002.md
```

문제 파일 형식:

```markdown
---
id: q-1 # 바꾸지 않는다 — 브라우저에 저장된 진도·북마크가 이 값을 가리킨다
question: 클로저란 무엇인가요?
difficulty: medium # easy | medium | hard
sub_category: 함수
tags:
  - 클로저
show_in_daily: true
show_in_flashcard: true
follow_ups: # 선택
  - question: 실무에서는 어떻게 쓰나요?
    keywords:
      - 모듈 패턴
    answer: |-
      답변 본문
---

답변 본문(마크다운)
```

- 새 문제는 해당 카테고리 폴더에 다음 번호로 파일을 만들고, 겹치지 않는 새 `id`를 붙인다.
- 필드가 빠지거나 `difficulty`가 잘못되거나 `id`가 겹치면 빌드와 `pnpm --filter fe-deep test`가 파일 경로와 함께 실패한다.
- Prettier가 frontmatter를 바꾸지 않도록 `content/questions/`는 `.prettierignore`에 들어 있다.

## 배우기 콘텐츠

질문을 처음 배우는 사람을 위한 설명과 그림은 질문 옆 `NNN.learn.yml`에 둔다. 없는 질문은 지금처럼 답변만 보여준다.

- 짝은 파일 이름으로 정한다. `network/008.learn.yml`은 `network/008.md`의 `id`에 붙는다. 질문 파일을 옮기거나 번호를 바꾸면 learn 파일도 같은 이름으로 함께 옮긴다.
- 빌드할 때 `/api/learn/<질문 id>`가 질문별 정적 JSON으로 만들어지면서 모든 learn 파일을 검사한다. 모르는 키, 빈 문자열, 범위를 벗어난 값, 짝 없는 파일이 있으면 `network/008.learn.yml checks[0].items`처럼 위치와 함께 실패한다.
- 모든 문자열은 마크다운이 아닌 일반 텍스트다. `sources`는 1개 이상의 https 주소로, 내용을 검증한 공식 문서를 적는다.

```yaml
guess: 배우기 전에 던지는 추측 질문
summary: 한 줄 요약
why: 왜 필요한가
steps: # 1개 이상
  - { title: 단계 이름, description: 설명 }
analogy: 비유
myths: # 1개 이상
  - { wrong: 흔한 오해, right: 바로잡는 설명 }
checks: # 1개 이상
  - { type: order, prompt: 순서대로 고르세요, items: [A, B, C] } # 적은 순서가 정답, 2개 이상, 중복 금지
  - { type: ox, text: 문장, answer: true, why: 이유 }
sources:
  - https://developer.mozilla.org/...
viz: # 선택, 아래 네 가지 중 하나
```

| `viz.type` | 쓰는 곳         | 필드                                                                                                                                                       |
| ---------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `flow`     | 순서 있는 단계  | `steps: [{ label, caption, skip? }]` — 한 단계씩 강조, `skip: true`인 단계는 "이 경우엔 건너뜀"으로 흐리고 줄을 긋는다                                     |
| `sequence` | 주고받는 메시지 | `actors: [왼쪽, 오른쪽]`, `fact_labels?`, `messages: [{ direction: right·left, label, detail }]`, `frames: [{ message_count, caption, facts? }]`           |
| `board`    | 칸의 상태 변화  | `code?: [줄]`, `columns: [{ id, title }]`, `frames: [{ caption, line?, columns? }]`, 칸 항목은 문자열 또는 `{ text, mark: hot·new·changed·bad·dim·empty }` |
| `timeline` | 시간 흐름 비교  | `note`, `rows: [{ name, milestones?: { visible_at, interactive_at }, segments: [{ label, start, end, kind }] }]`, `frames: [{ at, caption }]`              |

- 프레임에서 생략한 `facts`·`columns`의 열은 앞 프레임 값을 이어받고, `[]`를 적으면 비운다. 첫 프레임 앞은 모두 빈 상태다. `line`을 생략하면 강조하지 않는다.
- `flow`의 `skip`은 생략하면 `false`다. 건너뛴 단계도 한 프레임을 차지하므로 `caption`에 왜 건너뛰는지 적는다(예: transform만 바꾸면 Layout·Paint를 건너뛴다).
- `timeline`의 0~100은 실제 시간이 아니라 상대 진행률이다. `frames`의 `at`은 앞 프레임보다 작을 수 없다.

## Architecture — FSD 2.1

```
app/                      # Next 라우팅 진입점 (/, reference, learn, search, mypage, privacy, terms)
content/                  # 문제 원본 마크다운
src/
├── app/                  # FSD app 레이어 — 프로바이더, 전역 스타일, 헤더·푸터
├── views/                # 화면
├── features/             # 북마크
├── entities/
│   ├── question/             # 질문·카테고리 — model/server가 content/questions를 읽음
│   └── progress/             # 학습 진도(브라우저 저장)
└── shared/               # 설정, 유틸리티
```

**의존성 방향**: `app → views → features → entities → shared`

## Getting Started

```bash
pnpm install
pnpm --filter fe-deep dev     # http://localhost:3009
pnpm --filter fe-deep test    # 단위 테스트 + 문제 파일 검증
pnpm --filter fe-deep test:e2e
```
