# Proposal — detail-button

## Why

화면 녹화에서 추천 결과의 "자세히 보기"를 누르는 사람이 보이지 않았다 (2026-12-30 사용자 확인). 카드 오른쪽 아래의 작은 글자라 누를 수 있는 곳으로 보이지 않았을 수 있다.

## What Changes

- 추천 카드의 "자세히 보기"를 카드 폭을 채운 남색 버튼(흰 글자 + 하늘색 화살표, 2026-12-30 사용자 선택) 모양으로 바꾼다 (휴대폰·PC 같음)
- 카드 전체가 상세로 가는 링크인 것, 문구, 측정 이벤트(`click_recommendation`)는 그대로 둔다

### 제외 범위 (Won't)

- [결과 복사], 카드 내용, 상세 화면 변경

## Capabilities

### Modified Capabilities

- `cert-recommendation`
