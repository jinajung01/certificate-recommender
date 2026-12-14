# Proposal — app-foundation

## Why

스프린트 1의 모든 화면(D0~D4)은 같은 레이아웃·상단 탭·Mock 데이터·버튼 규칙 위에서 동작한다. 이 바탕을 먼저 하나로 만들어 두어야 이후 Change(chatbot-recommendation, cert-detail-postings 등)를 서로 독립적으로 구현하고 검증할 수 있다.

## What Changes

- Next.js + TypeScript + Tailwind CSS + shadcn/ui 프로젝트를 만들고 `npm run build`가 통과하게 한다
- 모바일 퍼스트 레이아웃(최대 너비 440px, 가운데 정렬, 카드형)과 상단 탭(홈 / AI 챗봇 / 내 추천)을 만든다
- 컬러 토큰(60:30:10 초안, CLAUDE.md 3)과 Pretendard 폰트를 적용한다
- D0 홈 대시보드를 만든다 (주 버튼 → D1)
- 요청을 보내는 버튼이 쓰는 공통 Active(중복 클릭 방지) 동작을 만든다
- Mock 데이터를 만든다: 자격증 5개(응시 가능 3 / 제외 2), 우대 공고, 일정·응시료, AI 응답(Day 10 AI 명세 ③ JSON 형식)

### 개발 범위 (Must)

- D0 홈: 제목, AI 안내 문구, 범위 칩, 주 버튼 [전공·직무로 자격증 추천받기] → D1, 보조 버튼 [정한 자격증 정보 보기] → D3 (2026-12-14 사용자 결정)
- 상단 탭 3개와 탭 이동
- Mock 데이터와 공통 버튼 규칙

### 제외 범위 (Won't, 이번 Change)

- D0 하단 채팅칸(자격증 이름으로 바로 묻기): US-03 / KAN-6(Should) 범위라 스프린트 1 밖. 화면에서 어떻게 처리할지는 확인 필요
- D0E(바로 묻기에서 자격증을 못 찾음): KAN-6 범위
- 실제 AI 연동·백엔드 저장, 회원 로그인(P-01)

## Capabilities

### New Capabilities

- `app-shell`: 모바일 퍼스트 레이아웃, 상단 탭 이동, D0 홈, 요청 버튼의 Active(중복 클릭 방지) 규칙
- `cert-catalog`: 화면에 보여 줄 수 있는 자격증과 그 정보(공고·일정·응시료)의 범위, 예시 데이터 표시 규칙, AI 응답 형식

### Modified Capabilities

- 없음

## Impact

- 새 프로젝트 파일 전체 (`src/` 아래 앱 구조, `src/mocks/`)
- 이후 모든 Change가 이 Change의 레이아웃·토큰·Mock·버튼을 쓴다

## 출처

- Jira: [KAN-4](https://jinajung01.atlassian.net/browse/KAN-4) (홈에서 챗봇 진입, Day 07 시나리오 A) — 스프린트 1
- Notion Day 09 PRD US-01: https://app.notion.com/p/430b87bcdf89807a8585ef6ec7fb879d
- Notion Day 10 D0 화면 설계·정책 P-01·P-02·AI 명세 ③: https://app.notion.com/p/431b87bcdf89806ebe04c3944f95646c
- Notion Day 07 IA·시나리오 A: https://app.notion.com/p/42cb87bcdf8980a6b2b8c5329c2749ed
- Figma D0 홈: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1007
- 프로젝트 규칙: CLAUDE.md 1·3·4
