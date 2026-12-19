# Proposal — chatbot-recommendation

## Why

구직자는 내 조건으로 응시할 수 있는 자격증인지 확인할 방법이 없어 기준 한두 가지로 고른다 (Day 03 POV, Day 09 ①). 챗봇에 전공·목표 직무를 말하면 응시 가능한 자격증 최대 3개와 이유, 제외된 자격증과 이유를 보여 주는 것이 MVP의 핵심 흐름이다 (Day 09 Must ①, NSM의 시작점).

## What Changes

- D1 AI 챗봇: 첫 안내, 입력, 전송
- D1-1 추가 질문(D1의 Partial): 빠진 전공·목표 직무를 묻고, 학력이 필요할 때만 학력 버튼 5개로 한 번 묻는다
- D1L 로딩, D1-2 지연 안내(D1의 Error): 5초 초과·형식 오류 시 안내, 입력 유지, 다시 시도
- 범위 밖 질문 안내 ("지금은 국가기술자격만 다뤄요")
- D2 내 추천: 응시 가능 최대 3개 + 추천 이유, 제외 목록 + 제외 이유, 고지 문구 상시 노출
- D2P(1~2개), D2N(0개) 상태
- D1 전송, D1-1 선택 버튼, D1-2 다시 시도에 Active(중복 클릭 방지)
- AI 추천 하루 10회 제한(브라우저 기준)과 초과 안내 (P-07, 2026-12-14 사용자 결정으로 포함)

### 개발 범위 (Must)

- 위 항목 전부 (US-01, Day 09 Must ①)

### 제외 범위 (Won't, 이번 Change)

- 실제 AI 호출, 응시 자격 판정 규칙 정리(KAN-15), 시스템 프롬프트(KAN-16): Mock으로 대체
- 제외된 자격증의 "되는 시점" 표시 (US-06, KAN-9, Should)
- D2 별표(저장): PRD에 없는 기능이라 만들지 않음 (Day 10 D2 미확정 항목)
- "관계없음" 피드백 버튼: PRD Must ⑤·Day 07에는 있으나 Day 10·Jira에 없음. 넣을지 확인 필요
- 회원 로그인 (P-01), 백엔드 저장
- 위시 자격증 일정 캘린더·알림, 취득 후 채용공고·원서 일정 자동 연결, 국가기술자격 외 자격 (Won't)

## Capabilities

### New Capabilities

- `cert-recommendation`: 챗봇 대화로 조건을 받아 응시 가능한 자격증을 추천하고, 결과·제외 이유·고지를 보여 주는 동작 (D1, D1-1, D1L, D1-2, D2, D2P, D2N)

### Modified Capabilities

- 없음

## Impact

- 새 화면: `/chat`(D1·D1-1·D1L·D1-2), `/recommendations`(D2·D2P·D2N)
- app-foundation의 Mock AI 응답, 공통 버튼, 레이아웃을 쓴다
- 추천 결과는 cert-detail-postings(D3)가 쓴다

## 출처

- Jira: [KAN-4](https://jinajung01.atlassian.net/browse/KAN-4) — 하위 작업 KAN-14(D1·D1-1 학력 버튼), KAN-17(결과·실패 처리), KAN-18(QA) / 범위 밖 KAN-15, KAN-16
- Notion Day 09 PRD US-01, NFR-01·05·06: https://app.notion.com/p/430b87bcdf89807a8585ef6ec7fb879d
- Notion Day 10 D1·D1-1·D1-2·D2 설계, P-02·03·04·08·09·12, AI 명세 ①~⑤: https://app.notion.com/p/431b87bcdf89806ebe04c3944f95646c
- Notion Day 07 시나리오 A: https://app.notion.com/p/42cb87bcdf8980a6b2b8c5329c2749ed
- Figma D1 https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1009 / D1-1 ?node-id=44-1173 / D1-2 ?node-id=25-379 / D2 ?node-id=1-1010
