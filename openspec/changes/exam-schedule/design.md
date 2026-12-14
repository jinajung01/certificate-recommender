# Design — exam-schedule

## Context

app-foundation의 일정 Mock은 항목마다 값·기준일·출처·승인 여부를 가진다. cert-detail-postings가 외부 이동 안내 Dialog를 공통으로 만들어 둔다. 동기는 proposal.md 참조.

Figma 프레임: D4 https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1012 — 사용 한도로 직접 읽지 못함. 구성과 문구는 Notion Day 10 D4 설계서를 따른다. Day 10에 따르면 D4 화면에는 출처가 없다(NFR-03과 다름).

## Goals / Non-Goals

**Goals:**
- 칸마다 승인 여부로 값 / "확인 중"을 정해, D4 / D4P / D4N이 데이터만으로 결정되게 한다

**Non-Goals:**
- 회차 선택, 다음 회차 화면, D5 교재·강의

## Decisions

### 1. 칸 하나 = 정보 하나 + 상태
- 접수(필기·실기), 시험일, 응시료, 공부법(필기·실기)을 각각 칸으로 두고, 칸 컴포넌트가 승인 여부·출처 유무를 보고 값 또는 "확인 중"을 그린다
- 화면 상태 이름(D4 / D4P / D4N)은 승인된 칸 개수로 정해 QA·로그에서 구분한다

### 2. 출처 표시 위치 (임시)
- 확정 전까지 각 칸 아래에 작은 보조 글자("출처: {source}")로 둔다. 기준일은 화면 위에 한 번 보여 준다 (Day 10 구성)
- KAN-31에서 위치가 정해지면 칸 컴포넌트만 고친다

### 3. 표기 함수
- 금액·날짜 포맷 함수를 공통으로 두고 D4가 모든 값을 이 함수로 그린다

### 4. 공부법 아코디언
- shadcn/ui Accordion(single 모드, 접기 허용)으로 한 번에 하나만 펼친다

### 5. 컬러 (CLAUDE.md 3)
- 칸은 카드 표면 `#FFFFFF`, 기준일·출처는 `#475569`, 접수 링크는 `#0369A1`
- "확인 중"은 경고 상태 컬러(글자용 `#B45309`). D3의 "근거 부족"과 같은 규칙

## Risks / Trade-offs

- [출처 위치가 나중에 바뀜] → 칸 컴포넌트 한 곳만 고치면 되도록 했다
- [D5 버튼 처리 미정] → 결정 전까지 오류가 나지 않게 막아 두고 TODO로 남긴다

## Open Questions

- D5 버튼 숨김 / "준비 중", 다음 회차 버튼·접수 기간 지남 처리 (proposal 제외 범위). 어느 쪽이든 D4의 나머지 구조는 같다
- D4 Loading·Error 화면 문구
