# Proposal — exam-schedule

## Why

구직자는 시험 일정·응시료·공부법을 여러 사이트(Q-Net, 커뮤니티)를 돌아다니며 따로 찾는다 (Day 09 ① 대안). 자격증을 정한 뒤 바로 준비를 시작할 수 있도록 한 화면에 모아 보여 준다. 정보는 출처·기준일과 함께 보여 주어 믿고 쓸 수 있게 한다 (Day 09 Must ③·④, NSM의 끝점 "일정·비용 확인까지 마친 사용자").

## What Changes

- D4 일정·비용·공부법: 뒤로, 자격증 이름·기준일, 원서접수(필기·실기 기간 + 접수 링크), 시험 일정, 비용, 공부법 펼침(필기·실기, 한 번에 하나)
- 출처 표시 (P-05)
- D4N(승인 전 → 숨기고 "확인 중"), D4P(일부만 승인 → 승인 안 된 칸만 "확인 중")
- 접수 링크의 외부 이동 안내 (cert-detail-postings의 공통 안내 재사용)
- 날짜·금액 표기 통일 ("25,000원", "2027.04.19")

### 개발 범위 (Must)

- 위 항목 전부 (US-04, Day 09 Must ③·④)

### 제외 범위 (Won't, 이번 Change)

- [추천 교재·강의 보기] → D5: D5는 US-05/KAN-8(Should)로 스프린트 1 밖. 버튼을 숨길지 "준비 중"으로 보여 줄지 확인 필요
- [다음 회차 →] 화면: Day 10에 화면 없음. 확인 필요
- 이번 회차 접수 기간이 지났을 때 다음 회차 자동 표시 (Day 07 시나리오 C): 확인 필요
- 일정 데이터 정리·운영자 검수 절차 (KAN-29, KAN-30): Mock으로 대체
- 위시 자격증 일정 캘린더·알림, 취득 후 채용공고·원서 일정 자동 연결 (MVP Won't)

## Capabilities

### New Capabilities

- `exam-prep-info`: 자격증 하나의 접수·시험 일정, 응시료, 공부법을 출처·기준일·승인 상태와 함께 보여 주는 동작 (D4, D4N, D4P)

### Modified Capabilities

- 없음

## Impact

- 새 화면: `/certs/[certId]/schedule` (D4)
- cert-detail-postings의 [일정·비용·공부법 보기]가 이 화면으로 온다
- app-foundation의 일정 Mock(기준일·출처·승인 여부)과 cert-detail-postings의 외부 이동 안내를 쓴다

## 출처

- Jira: [KAN-7](https://jinajung01.atlassian.net/browse/KAN-7) — 하위 작업 KAN-31(출처 위치·확인 중 화면), KAN-32(D4 구현), KAN-33(QA) / 범위 밖 KAN-29, KAN-30
- Notion Day 09 PRD US-04, Must ③·④, NFR-03: https://app.notion.com/p/430b87bcdf89807a8585ef6ec7fb879d
- Notion Day 10 D4 설계, P-05: https://app.notion.com/p/431b87bcdf89806ebe04c3944f95646c
- Notion Day 07 시나리오 C: https://app.notion.com/p/42cb87bcdf8980a6b2b8c5329c2749ed
- Figma D4: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1012
