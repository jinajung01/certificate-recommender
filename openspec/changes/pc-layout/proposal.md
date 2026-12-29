# Proposal — pc-layout

## Why

PC 화면이 휴대폰 화면을 넓힌 모양이라 아쉽고, 공부 계획 카드와 [일정·비용·공부법 보기]가 함께 있어 헷갈렸다 (2026-12-29 사용자 피드백).

## What Changes

- D4(일정·비용·공부법)를 D3에 합친다. 버튼을 없애고 "시험 일정과 비용", "공부 시작하기"를 바로 보여 준다. 예전 `/certs/{id}/schedule` 주소는 D3로 넘긴다
- PC D3: 왼쪽 넓은 칸에 정보, 오른쪽 좁은 칸에 공부 계획 카드가 스크롤을 따라온다
- PC D2: 자격증 카드를 나란히 두고, 내 조건과 [결과 복사]를 위에 한 줄로 둔다
- D5(교재·강의) 입구는 `materials-entry`에서 다시 만든다
- 동작하지 않던 [다음 회차 → (준비 중)]을 없앤다

### 제외 범위 (Won't)

- 판정·추천 규칙, 일정·응시료 값, 첫 화면 변경

## Capabilities

### Modified Capabilities

- `cert-detail` (`exam-prep-info`의 내용을 D3에서 보여 준다)
- `cert-recommendation`
