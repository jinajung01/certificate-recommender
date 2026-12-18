# Design — study-materials

## Context

- D4(`src/components/schedule/schedule-detail.tsx`)의 [추천 교재·강의 보기]는 지금 비활성 "준비 중"이다 (exam-schedule 3.1)
- 외부 이동 안내 `ExternalLinkDialog`(cert-detail-postings)가 있고, 신고 기록(`src/lib/feedback.ts`)이 sessionStorage + 개발용 콘솔 로그 방식으로 되어 있다
- 동기는 proposal.md 참조

Figma 프레임: D5 https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1013 — 사용 한도로 직접 읽지 못함. 구성과 문구는 Notion Day 10 D5 설계서를 따른다. D5N 프레임은 없다.

## Goals / Non-Goals

**Goals:**
- Mock 데이터만으로 D5 / D5P / D5N이 정해지게 한다
- 순서가 제휴 여부와 무관하다는 것을 테스트로 보장한다

**Non-Goals:**
- 제휴처 연동, 가격·평점, 실제 이미지, 서버 집계

## Decisions

### 1. Mock 데이터 (`src/mocks/materials.ts`)
- 항목: `{ id, certId, kind: "book" | "course", title, url, affiliate: boolean, order: number, approved: boolean }`
- 수수료 값은 데이터에 넣지 않는다. 순서는 `order`(운영자 지정)만 쓴다 (P-10)
- 이름은 실제 상품처럼 보이지 않게 "(예시)"를 붙이고, 링크는 example.com 같은 예시 주소를 쓴다 (CLAUDE.md 4)
- 시나리오: 정보처리기사 = 교재 3 + 강의 2, 일부 비제휴 + 비제휴가 1번(D5), 빅데이터분석기사 = 교재만(D5P), 컴퓨터활용능력 1급 = 없음(D5N), 승인 전 항목 1개 포함
- `// TODO(확인 필요): KAN-34 제휴처·KAN-35 고르는 기준` 

### 2. 목록 고르기 (`src/lib/materials.ts`)
- `selectMaterials(certId)` → 승인 + 링크 있는 항목만, `order` 오름차순, 교재 최대 3·강의 최대 2로 자르고, `{ state: "D5" | "D5P" | "D5N", books, courses }`를 돌려준다
- 상한은 상수 `MAX_BOOKS = 3`, `MAX_COURSES = 2` + `// TODO(확인 필요): 표시 개수 고정 여부 (Day 10 D5, KAN-35)`

### 3. 클릭 기록 (`src/lib/material-clicks.ts`)
- 신고 기록과 같은 방식: sessionStorage 키 `cert-recommender.materialClicks`, 개발 모드에서만 콘솔 로그
- 기록 시점은 외부 이동 안내의 [이동하기]를 눌렀을 때. [닫기]는 기록하지 않는다
- 서버 저장(가드레일 ② 집계)으로 바꿀 때 이 파일만 고친다

### 4. 화면 (`/certs/[certId]/materials`)
- 서버 페이지 + `params`는 `<Suspense>` 안에서 읽는다 (Next.js 16 규칙, D4와 같은 구조)
- 표지·썸네일은 외부 이미지를 불러오지 않고 회색 자리 + 아이콘(책 / 재생)으로 둔다 `// TODO(확인 필요): 실제 이미지 사용 여부`
- `ExternalLinkDialog`에 "이동하기를 눌렀을 때" 콜백을 하나 더 받게 해 클릭 기록을 남긴다 (기존 D3·D4 사용처는 그대로 동작)
- D5N 문구(임시): "아직 이 자격증에 연결된 교재·강의가 없어요." `// TODO(확인 필요): D5N 화면 없음 (KAN-36)`
- Loading·Error는 Day 10에서 확인 필요. 없는 자격증은 D4와 같은 "찾을 수 없음" 처리

### 5. D4 버튼
- [추천 교재·강의 보기]를 보조 버튼 모양 링크로 바꿔 D5로 보낸다. [다음 회차 →]는 그대로 "준비 중"
- D5N 자격증이어도 버튼은 보인다(D5에서 안내). 버튼을 숨길지는 확인 필요

### 6. 컬러 (CLAUDE.md 3, P-10)
- 제휴 안내 문구, "제휴" 표시, [자세히 보기] 링크는 모두 `#475569`(color.text.secondary). 하늘색·링크색을 쓰지 않는다
- "제휴" 표시는 테두리만 있는 작은 칩(테두리 `#CBD5E1`)
- 목록 카드는 `#FFFFFF`, 바탕 `#F8FAFC`

### 7. Active
- D5에는 서버로 요청을 보내는 버튼이 없다([자세히 보기]는 안내를 열고, [이동하기]는 새 창을 연다). Active 대상(CLAUDE.md 2)에 추가하지 않는다

## Risks / Trade-offs

- [링크가 강조색이 아니라 눈에 덜 띔] → P-10과 CLAUDE.md 3의 결정이다. 밑줄과 화살표 아이콘으로 링크임을 알린다
- [Mock 링크가 실제로는 없는 페이지] → 예시 주소임을 이름 "(예시)"와 함께 드러낸다

## Open Questions

- KAN-35 표시 개수(교재 3·강의 2 고정 여부)와 고르는 기준
- KAN-36 D5N 화면·문구, D5N일 때 D4 버튼 숨김 여부
- "제휴" 표시 위치(이름 옆 / 줄 끝)와 모양
- 실제 표지·썸네일 이미지 사용 여부
