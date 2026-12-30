# Proposal — past-schedule

## Why

SQLD·ADsP는 2027년 일정이 공지 전이라 "확인 중"만 보여, 다음에 할 일이 막힌다 (2026-12-30 사용자 결정).

## What Changes

- 공부 계획 화면(D4)에 "2027년 일정은 아직 공지 전"이라고 쓰고, 시행처 달력에서 확인한 2026년 첫 회차를 지난 일정으로 보여 준다
- 다음 일정이 확인되면(`ok`) 지난 회차는 저절로 사라진다

### 제외 범위 (Won't)

- 2027년 날짜 추정, 지난 날짜로 남은 날 계산
- 추천 카드와 상세의 "확인 중" 문구, 측정 이벤트 변경

## Capabilities

### Modified Capabilities

- `exam-prep-info`
