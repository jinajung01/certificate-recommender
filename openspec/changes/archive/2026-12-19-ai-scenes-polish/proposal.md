# Proposal — ai-scenes-polish

## Why

13일차 과제 기준 "AI 3장면(대기 / 결과 / 오류 대체 수단)"을 화면에서 더 분명하게 보여 주기 위해서다 (2026-12-18 사용자 요청). 기존 D1L·D2·D1-2는 Day 10 설계대로 동작했지만, 기다리는 중에 멈출 방법, 결과가 어떤 상태인지 한눈에 보는 표시, AI가 실패했을 때 다른 길이 없었다. Day 10 화면 설계와 정책서에는 없는 보강이다 (docs/traceability.md 6-21).

## What Changes

- D1L(대기): [취소] — 요청을 멈추고, 보낸 글을 입력칸에 되돌린다. 하루 10회(P-07)에 세지 않는다
- D2(결과): 상태 배지("응시 자격 확인됨" / "응시 가능 없음"), "이 조건으로 골랐어요" 조건 3줄 요약(전공·희망 직무·학력·경력), [결과 복사] + 2초 토스트
- D1-2(오류): P-12 지연 안내는 그대로 두고, 대체 수단 [Q-Net에서 직접 찾아보기](외부 이동 안내 거침)를 덧붙인다

### 개발 범위 (Must)

- 위 항목 전부 (Jira 카드 없음, 사용자 요청)

### 제외 범위 (Won't, 이번 Change)

- 확신도 점수 표시: AI 응답 형식(Day 10 AI 명세 Output JSON)에 확신도 값이 없어 만들지 않는다
- 전공·학력·경력·희망 직무 외 조건 요약 (P-08)

## Capabilities

### New Capabilities

- `ai-scenes`: AI 추천의 대기·결과·오류 장면에서 사용자가 멈추고, 결과 상태를 확인하고, 실패 시 다른 길로 갈 수 있게 하는 보강

### Modified Capabilities

- 없음 (cert-recommendation의 기존 요구사항은 바꾸지 않고 덧붙임)

## Impact

- `src/lib/chat-machine.ts` (CANCEL 이벤트, 문구 상수), `src/hooks/use-chat.ts` (cancel), `src/components/chat/chat-screen.tsx`, `src/components/recommendations/recommendation-result.tsx`
- 커밋 623815b, 2026-12-18 배포

## 출처

- 과제 기준: 13일차 프로젝트 페이지 "AI 3장면"
- 관련 정책: Notion Day 10 P-07, P-08, P-09, P-12 https://app.notion.com/p/431b87bcdf89806ebe04c3944f95646c
- Jira: 없음
