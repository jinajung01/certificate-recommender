# Proposal — report-not-helpful

## Why

추천이나 공고가 사용자 상황과 맞지 않을 때 알릴 방법이 있어야, 응시 자격 판정 오류와 "추천이 광고 같다"는 문제를 가드레일 지표로 잴 수 있다 (Day 09 ② 가드레일, Must ⑤). Day 08 관찰에서 버튼이 뒤로 가기와 헷갈렸다는 문제(P1)도 함께 고친다.

## What Changes

- D3 하단에 [도움 안 됨] 버튼 (뒤로 가기와 헷갈리지 않는 위치)
- D3-1 신고 팝업: 사유 3개 중 선택
- D3-2 감사 안내: 1.5초 표시 후 닫힘
- 신고 기록(Mock): 자격증·사유·시각
- 사유 버튼에 Active(중복 클릭 방지)

### 개발 범위 (Must)

- 위 항목 전부 (US-07, Day 09 Must ⑤ 중 "도움 안 됨")

### 제외 범위 (Won't, 이번 Change)

- 서버 저장과 신고율 집계 (KAN-47): Mock 기록으로 대체
- 신고 처리 흐름·검토 기한 운영 (KAN-44, P-11 3영업일/1영업일): 운영 쪽 일
- "관계없음" 버튼: PRD Must ⑤·Day 07에는 있으나 Day 10·Jira에 없음. 넣을지 확인 필요

## Capabilities

### New Capabilities

- `recommendation-feedback`: 사용자가 자격증 상세에서 추천·정보가 맞지 않음을 사유와 함께 알리고, 그 신고가 기록되는 동작 (D3-1, D3-2)

### Modified Capabilities

- 없음

## Impact

- D3 하단 버튼 영역에 [도움 안 됨] 추가 (cert-detail-postings가 남겨 둔 자리)
- Mock 신고 기록 저장소

## 출처

- Jira: [KAN-10](https://jinajung01.atlassian.net/browse/KAN-10) — 하위 작업 KAN-45(버튼 위치), KAN-46(팝업·감사 안내), KAN-48(QA) / 범위 밖 KAN-44, KAN-47
- Notion Day 09 PRD US-07, ② 가드레일, NFR-02: https://app.notion.com/p/430b87bcdf89807a8585ef6ec7fb879d
- Notion Day 10 D3 설계(신고 D3-1, 감사 안내 D3-2), P-11: https://app.notion.com/p/431b87bcdf89806ebe04c3944f95646c
- Figma D3-1 신고 팝업: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=32-1030
- Figma D3-2 감사 안내: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=32-1032
