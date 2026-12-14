# Proposal — demo-controls

## Why

발표 시연에서 입력을 손으로 치거나 실제 오류가 나기를 기다리지 않고, 추천 결과의 여러 상태(3개 / 1~2개 / 0개)와 오류 Fallback(D1-2)을 바로 보여 주기 위해서다 (CLAUDE.md 4, 2026-12-14 사용자 결정). 기획 문서(Notion)에는 없는 시연용 기능이다.

## What Changes

- D1 챗봇 안에 [예시 데이터 채우기] 버튼 (DEMO-01): Mock 시나리오의 전공·학력·경력·희망 직무를 입력칸에 채운다
- D1 챗봇 안에 [오류 Fallback 체험] 토글 (DEMO-02): 켜고 전송하면 D1-2 지연 안내를 보여 준다
- 두 기능 모두 Vercel 배포본에서도 보인다
- [예시 데이터 채우기]에 Active(중복 클릭 방지)

### 개발 범위 (Must)

- 위 항목 전부 (KAN-49)

### 제외 범위 (Won't, 이번 Change)

- D1 밖 다른 화면에 시연 기능 두기
- 전공·학력·경력·희망 직무 외 항목 채우기 (P-08)

## Capabilities

### New Capabilities

- `demo-controls`: 시연을 위해 예시 입력을 채우고 AI 실패 상황을 흉내 내는 D1 안의 조작 도구

### Modified Capabilities

- 없음

## Impact

- D1 화면에 버튼·토글 추가
- chatbot-recommendation의 대화 상태 머신과 app-foundation의 Mock AI 호출 함수를 쓴다 (토글이 Mock 응답을 실패로 바꿈)

## 출처

- Jira: [KAN-49](https://jinajung01.atlassian.net/browse/KAN-49) (에픽 KAN-11) — 하위 작업 없음
- 프로젝트 규칙: CLAUDE.md 4 (Notion 기획 문서에는 없음)
- 관련 정책: Notion Day 10 P-08, P-12 https://app.notion.com/p/431b87bcdf89806ebe04c3944f95646c
- Figma D1: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1009 (시연 기능은 Figma에 없음)
