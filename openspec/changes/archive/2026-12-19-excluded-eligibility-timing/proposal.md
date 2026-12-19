# Proposal — excluded-eligibility-timing

## Why

지금 D2는 응시할 수 없는 자격증을 "제외: {이름}"과 이유로만 보여 준다. 구직자는 "그럼 언제 딸 수 있는가"를 알아야 준비 계획을 세울 수 있다 (Day 09 US-06, Should ②, Day 06 S2). 응시 자격 판정은 운영자가 검수한 규칙으로 처리하는 구조이므로(Day 10 AI 명세), 응시 가능 시점도 같은 규칙에서 꺼내 보여 준다. 틀린 시점은 판정 오류 신고율(가드레일 ①, NFR-02)을 올리므로 규칙에 없는 시점은 만들지 않는다.

## What Changes

- D2 제외 목록의 각 행에 제외 이유와 함께 "응시 가능 시점"을 보여 준다 (US-06)
- 시점은 검수된 응시 자격 규칙 Mock에서 가져온다. 사용자가 입력한 학력(과 경력)에 맞는 규칙이 없으면 "확인 중"으로 표시한다
- 시점은 날짜가 아니라 조건으로 표시한다(예: "졸업 예정 학기부터"). 졸업 날짜 같은 추가 개인정보를 받지 않기 위해서다 (P-08). 표시 방식은 임시 (KAN-40)
- 제외 이유와 시점이 같은 말을 반복하지 않도록 Mock의 제외 이유 문구를 나눈다
- D2·D2P·D2N 모두 같은 규칙으로 표시하고, 고지 문구(P-09)는 그대로 둔다

### 개발 범위 (Must)

- 위 항목 전부 (US-06, KAN-42·KAN-43)

### 제외 범위 (Won't, 이번 Change)

- 상위 20개 종목 응시 자격 규칙 정리 (KAN-39, 기획): Mock 5개 종목 규칙으로 대체
- 실제 날짜 계산(예: "2027년 3월부터"): 졸업 예정일 등 추가 입력이 필요해 P-08과 충돌. 날짜로 할지는 KAN-40 결정 후
- 제외 행을 눌렀을 때 이동 (KAN-41 "동작 정하기"): 결정 전까지 지금처럼 이동하지 않는다
- 응시 가능해지는 날 알림·캘린더 (MVP Won't ①)
- AI 응답 JSON 형식 변경: 시점은 AI가 아니라 판정 규칙에서 온다 (AI 명세 ③ 형식 유지)

## Capabilities

### New Capabilities

- `exclusion-timing`: 추천에서 제외된 자격증마다 제외 이유와 검수된 규칙에 따른 응시 가능 시점(조건)을 보여 주는 동작 (D2 제외 목록, D2P, D2N)

### Modified Capabilities

- 없음 (chatbot-recommendation의 D2 명세는 아직 메인 명세로 옮겨지지 않았다. 제외 목록의 기존 이유 표시는 그대로 두고 시점을 더한다)

## Impact

- D2 결과 컴포넌트(`recommendation-result.tsx`)의 제외 목록
- 새 응시 자격 규칙 Mock(`src/mocks/`)과 시점 찾기(`src/lib/`)
- AI 응답 Mock(`aiResponses.ts`)의 제외 이유 문구 정리
- 저장된 추천 결과의 조건(학력·경력)을 읽는다. 새로 저장하는 값은 없다

## 출처

- Jira: [KAN-9](https://jinajung01.atlassian.net/browse/KAN-9) — 하위 작업 KAN-39(규칙에 응시 가능 조건 추가, 기획), KAN-40(시점 표시 방식, 기획), KAN-41(제외 목록 시점 표시·제외 행 동작, 디자인), KAN-42(판정 결과에 조건·시점 넣어 표시, 개발), KAN-43(QA: 이유·시점 표시, 틀린 시점 0건). 스프린트: KAN 1 스프린트 2
- Notion Day 09 PRD US-06, Should ②, NFR-02, 가드레일 ①: https://app.notion.com/p/430b87bcdf89807a8585ef6ec7fb879d
- Notion Day 10 D2 설계, P-03, AI 명세(판정은 규칙, ① eligibility_result): https://app.notion.com/p/431b87bcdf89806ebe04c3944f95646c
- Figma D2: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1010
