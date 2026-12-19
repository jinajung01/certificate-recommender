# Design — report-not-helpful

## Context

cert-detail-postings가 D3 하단 버튼 영역에 [도움 안 됨] 자리를 남겨 둔다. 서버가 없으므로 신고는 브라우저 안에만 기록한다. 동기는 proposal.md 참조.

Figma 프레임 (사용 한도로 직접 읽지 못함. 구성과 문구는 Notion Day 10 D3 설계서를 따름)
- D3 자격증 상세: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1011
- D3-1 신고 팝업: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=32-1030
- D3-2 감사 안내: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=32-1032

## Goals / Non-Goals

**Goals:**
- 나중에 서버 저장(KAN-47)으로 바꿀 때 화면 코드를 고치지 않도록 기록을 함수 하나 뒤에 둔다

**Non-Goals:**
- 신고율 집계 화면, 운영자 검토 도구

## Decisions

### 1. 기록은 `reportFeedback({ certId, reason })` 함수 하나로
- Mock 구현은 시각을 붙여 sessionStorage 배열에 쌓고 개발 콘솔에 남긴다
- 대안: localStorage → 오래 남아 데이터 최소화(P-08)에 맞지 않아 제외

### 2. 팝업은 shadcn/ui Dialog, 감사 안내는 같은 Dialog 안의 상태 전환
- D3-1 → D3-2를 같은 Dialog에서 바꾸고 1.5초 뒤 닫는다. 화면 깜빡임을 줄이기 위해서다
- 1.5초는 설정값 하나로 둔다 (근거 확인 필요)

### 3. 사유 버튼은 app-foundation 공통 버튼(Active)
- 기록 함수가 끝날 때까지 세 버튼 모두 비활성으로 둔다. 다른 사유를 연달아 눌러 두 건이 생기는 것도 막는다

### 4. 컬러 (CLAUDE.md 3)
- [도움 안 됨]은 보조 버튼(`#F1F5F9` + 테두리). 주 버튼처럼 눈에 띄면 실수로 누르기 쉽다
- 사유 버튼도 보조 버튼, 감사 안내 글자는 `#0F172A`

## Risks / Trade-offs

- [Mock 기록은 탭을 닫으면 사라짐] → 시연·검증 목적에는 충분하다. 실제 수집은 KAN-47에서 한다
- [같은 사용자가 같은 자격증을 여러 번 신고] → 이번 범위에서는 막지 않는다 (P-11 누적 기준 확인 필요)
