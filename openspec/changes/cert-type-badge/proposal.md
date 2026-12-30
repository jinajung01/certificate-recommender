# Proposal — cert-type-badge

## Why

추천받은 자격증이 국가자격인지 민간자격인지 바로 알기 어렵다 (2026-12-30 사용자 요청).

## What Changes

- 추천 카드와 상세의 이름 근처에 종류 딱지를 회색으로 둔다: "국가기술자격", "국가공인 민간자격"
- 이름에 급수가 없는 시험(GTQ, GTQi, ITQ, KBS한국어능력시험, TESAT)은 공인된 급수를 함께 적는다
- 확인된 두 종류가 아니면 딱지를 붙이지 않는다

### 제외 범위 (Won't)

- 시험장 지역, 종류로 거르기

## Capabilities

### Modified Capabilities

- `cert-catalog`
