# Proposal — soft-launch-certs

## Why

소프트 런칭(2026-12-30~31) 테스트 대상은 AI PM 과정 수강생이다. 처음 기획은 국가기술자격만 다루지만(P-02), 서비스 기획 직무 준비생이 자주 찾는 SQLD·ADsP는 국가공인 민간자격이라 빠져 있다. 2026-12-22에 소프트 런칭부터 두 자격증을 함께 다루기로 정했다. 처음 기획 문서는 그대로 두고 이 Change에 바뀐 점만 적는다.

## What Changes

- 범위 문구를 "국가기술자격과 SQLD·ADsP만 다뤄요"로 바꾼다 (D0 범위 칩, D0·D1 범위 밖 안내)
- 자격증 목록에 SQLD, ADsP, 경영정보시각화능력, 사회조사분석사 2급을 더한다
- 7개 자격증의 응시자격·일정·비용·공부법을 출처·기준일과 함께 넣는다. 시행처 원문과 대조하지 못한 값과 검수 전 공부법은 "확인 중"으로 보인다 (P-05)
- D4가 CBT 시험 기간, 실기 없는 시험, 상시시험을 보여 줄 수 있게 한다
- PM·기획 직무를 입력하면 전공·학력에 따라 추천이 달라지는 Mock 규칙을 더한다

### 제외 범위 (Won't, 이번 Change)

- 실제 AI 연결
- D4의 실기 시험일·실기 응시료 (Day 10 D4에 없음, 확인 필요)
- 접수가 지난 뒤 다음 회차 표시 (Day 10 D4 미확정)
- 새 자격증의 우대 공고, 교재·강의 데이터

## Capabilities

### Modified Capabilities

- `cert-catalog`, `cert-direct-ask`, `cert-recommendation`, `app-shell`, `exam-prep-info`
