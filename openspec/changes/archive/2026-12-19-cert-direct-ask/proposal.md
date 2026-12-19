# Proposal — cert-direct-ask

## Why

자격증을 이미 정한 구직자는 챗봇 대화를 거치지 않고 그 자격증 정보로 바로 가고 싶어 한다 (Day 09 US-03, Day 07 시나리오 C). 지금 D0 하단 채팅칸은 "준비 중"으로 막혀 있다(app-foundation, 2026-12-14 결정). 이 Change는 채팅칸에 자격증 이름을 넣으면 그 자격증 상세(D3)로 보내고, 범위 밖이거나 찾지 못하면 안내한다.

## What Changes

- D0 하단 채팅칸 열기: "준비 중" 표시를 없애고 입력·[전송]을 쓸 수 있게 한다
- 입력한 문장에서 자격증 이름을 찾아 Mock 자격증 목록과 연결한다. 정식 명칭과 줄임말(예: "정처기")을 알아듣는다 (KAN-24, KAN-25)
- 찾으면 해당 자격증 D3로 이동한다. D3의 [←]는 D0으로 돌아온다 (cert-detail-postings의 `from=home` 규칙 재사용)
- 국가기술자격이 아닌 자격(어학·국가전문·민간 등)을 물으면 "지금은 국가기술자격만 다뤄요"를 안내한다 (P-02)
- 찾지 못하면 D0E 안내를 채팅칸 바로 위에 보여 주고, 입력한 내용은 그대로 둔다
- [전송]에 Active(중복 클릭 방지)를 적용한다

### 개발 범위 (Must)

- 위 항목 전부 (US-03, KAN-25·KAN-27·KAN-28)

### 제외 범위 (Won't, 이번 Change)

- 상위 20개 종목 전체 연결 (KAN-25): Mock 자격증 5개만 연결한다. 실제 목록은 데이터가 생기면 교체
- D1 챗봇에서 자격증 이름을 알아듣고 D3로 보내는 동작 (Day 10 D1 "보드 설명 4번"): D0과 겹쳐 정리 필요로 남아 있어 넣지 않는다
- 바로 D4(일정·비용·공부법)로 보내는 흐름 (Day 07 시나리오 C): Day 09 US-03·Day 10 D0·Jira KAN-6은 D3로 정했으므로 D3를 따른다 (RTM 6-16)
- 자격증 이름 검색 자동완성, 최근 검색어 저장 (기획에 없음)
- 실제 AI로 이름 해석 (백엔드 없음, Mock 규칙으로 처리)

## Capabilities

### New Capabilities

- `cert-direct-ask`: D0 채팅칸에 입력한 자격증 이름을 Mock 자격증 목록과 맞춰 D3로 보내고, 범위 밖·못 찾음을 안내하는 동작 (D0, D0E)

### Modified Capabilities

- 없음 (D0 화면의 "준비 중" 처리는 app-foundation 구현을 바꾸는 것이며, app-foundation 명세는 채팅칸 동작을 정하지 않았다)

## Impact

- D0 (`src/app/page.tsx`) 하단 채팅칸과 page 테스트
- 새 이름 사전 Mock (`src/mocks/`)과 이름 찾기 로직 (`src/lib/`)
- D3의 [←] 목적지 규칙(`from=home`)을 그대로 사용

## 출처

- Jira: [KAN-6](https://jinajung01.atlassian.net/browse/KAN-6) — 하위 작업 KAN-24(이름 범위·우선순위, 기획), KAN-25(이름 → 목록 연결, 개발), KAN-26(D0E 화면·D3 뒤로 목적지·보조 버튼 문구, 디자인), KAN-27(D0 채팅칸 → D3, 범위 안내, 프론트), KAN-28(QA). 스프린트: KAN 1 스프린트 2
- Notion Day 09 PRD US-03: https://app.notion.com/p/430b87bcdf89807a8585ef6ec7fb879d
- Notion Day 10 D0 설계, P-02: https://app.notion.com/p/431b87bcdf89806ebe04c3944f95646c
- Notion Day 07 시나리오 B·C: https://app.notion.com/p/42cb87bcdf8980a6b2b8c5329c2749ed
- Figma D0: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1007 (D0E 프레임 없음)
