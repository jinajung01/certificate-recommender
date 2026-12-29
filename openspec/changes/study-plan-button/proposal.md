# Proposal — study-plan-button

## Why

추천을 본 뒤 다음에 할 일이 눈에 띄지 않았다. 추천 결과 화면을 읽기 쉽게 바꾸고, 공부 계획을 원하는 사람이 있는지 기능을 만들기 전에 잰다 (2026-12-29 사용자 결정).

## What Changes

- 추천을 자격증별 카드로 나눈다: 응시 가능 표시, 이름, 이유, 다음 시험일
- 제외 칸은 배경색을 다르게 하고 "지금은 안 돼요" 제목을 단다
- [시험일까지 공부 계획 받기] 버튼: 누르면 준비 중이라고 알린다
- 이벤트 2개: `view_recommendations`, `click_study_plan`. 이름만 보내고 입력한 조건은 보내지 않는다 (P-08)

### 제외 범위 (Won't)

- 공부 계획 기능, 판정 규칙·추천 규칙 변경, 첫 화면 변경

## Capabilities

### Modified Capabilities

- `cert-recommendation`
