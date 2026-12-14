# Design — cert-detail-postings

## Context

app-foundation의 Mock(자격증·공고)과 chatbot-recommendation의 D2 → D3 이동이 준비되어 있다. 동기는 proposal.md 참조.

Figma 프레임: D3 https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1011 — 사용 한도로 직접 읽지 못함. 구성과 문구는 Notion Day 10 D3 설계서를 따른다.

## Goals / Non-Goals

**Goals:**
- 공고 개수에 따라 Default / Partial / Empty가 데이터만으로 정해지게 한다
- report-not-helpful이 하단에 [도움 안 됨]을 붙일 자리를 남긴다

**Non-Goals:**
- 공고 수집·검증, 실제 외부 공고 API

## Decisions

### 1. 공고 상태 결정 규칙
- 출처가 있는 공고만 센다. 0개 → D3N, 기준 개수 미만 → D3P, 그 외 → Default. 최대 3개만 표시
- "적다"의 기준 개수는 설정값 하나로 둔다 (지금은 확인 필요라 임시로 2개 미만 = 1개). 값이 정해지면 숫자만 바꾼다

### 2. 외부 이동 안내는 shadcn/ui Dialog
- [공고 ↗] → 안내 Dialog → 확인 시 `window.open`(새 창, `noopener`)
- D4의 [접수 ↗]도 같은 안내를 쓰므로 공통 컴포넌트로 만든다 (exam-schedule이 재사용)

### 3. 하단 버튼 영역
- [다른 자격증 보기] 하나를 두고, [도움 안 됨]이 들어올 자리를 둔다. 두 버튼은 [←] 뒤로 가기와 떨어진 하단에 둔다 (Day 08 관찰 P1: 뒤로 가기와 혼동)

### 4. 컬러 (CLAUDE.md 3)
- 요약 카드·공고 카드는 카드 표면 `#FFFFFF`. [일정·비용·공부법 보기]는 주 버튼
- 공고 링크 글자는 `#0369A1`. "근거 부족"은 경고 상태 컬러(글자용 `#B45309`)

## Risks / Trade-offs

- [3개 vs 2개, 3초 vs 2초 미확정] → 최대 개수·기준 개수를 설정값으로 두어 결정 후 숫자만 바꾼다. 시간 기준은 Mock에서 둘 다 만족한다
- [Figma와 세부 배치가 다를 수 있음] → Figma를 읽을 수 있을 때 비교 작업을 tasks에 둔다

## Open Questions

- 마감 지난 공고 처리, "공고가 적다"의 기준 개수, D3 Loading·Error 화면 문구
