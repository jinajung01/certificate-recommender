# Proposal — cert-detail-postings

## Why

구직자는 자격증이 실제 채용에 도움이 되는지 미리 확인할 방법이 필요하다 (Day 03 POV). 지금은 취업 사이트와 지인에게 따로 확인한다 (Day 09 ① 인터뷰 P3). 자격증 상세에서 요약 정보와 그 자격증을 우대하는 공고 예시를 함께 보여 준다 (Day 09 Must ②).

## What Changes

- D3 자격증 상세: 뒤로, AI 안내 문구, 요약 카드(이름, 종류·등급, 시행처, 응시자격, 시험, 합격 기준, 직무), [일정·비용·공부법 보기]
- 우대 공고 목록과 원문 링크, 외부 이동 안내
- D3N(공고 없음)·D3P(공고 적음) "근거 부족" 표시
- 하단 [다른 자격증 보기] → D2

### 개발 범위 (Must)

- 위 항목 전부 (US-02, Day 09 Must ②)

### 제외 범위 (Won't, 이번 Change)

- [도움 안 됨] 버튼과 신고 팝업: report-not-helpful Change에서 다룬다
- 공고 수집·확인·승인 (KAN-19·20·21): Mock으로 대체
- D0 채팅칸에 자격증 이름을 쳐서 D3로 오는 경로 (US-03, KAN-6). D0 보조 버튼 [정한 자격증 정보 보기] → D3는 이번 범위에 포함 (app-foundation)

## Capabilities

### New Capabilities

- `cert-detail`: 자격증 하나의 요약 정보와 우대 공고 예시를 보여 주고 D2·D4·외부 공고로 이어 주는 동작 (D3, D3N, D3P)

### Modified Capabilities

- 없음

## Impact

- 새 화면: `/certs/[certId]` (D3)
- chatbot-recommendation의 D2 자격증 행이 이 화면으로 온다
- report-not-helpful과 exam-schedule이 이 화면에 버튼·이동을 더한다

## 출처

- Jira: [KAN-5](https://jinajung01.atlassian.net/browse/KAN-5) — 하위 작업 KAN-22(D3 구현), KAN-23(QA) / 범위 밖 KAN-19, KAN-20, KAN-21
- Notion Day 09 PRD US-02, NFR-01: https://app.notion.com/p/430b87bcdf89807a8585ef6ec7fb879d
- Notion Day 10 D3 설계, P-06: https://app.notion.com/p/431b87bcdf89806ebe04c3944f95646c
- Notion Day 07 시나리오 B(공고 적음 → 근거 부족): https://app.notion.com/p/42cb87bcdf8980a6b2b8c5329c2749ed
- Figma D3: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1011
