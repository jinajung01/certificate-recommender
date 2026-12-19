# Design — chatbot-recommendation

## Context

app-foundation이 레이아웃·탭·공통 버튼(Active)·Mock AI 응답을 준비해 둔다. 이 Change는 그 위에 D1·D2 화면을 올린다. 동기는 proposal.md 참조.

Figma 프레임 (Figma는 사용 한도로 직접 읽지 못함. 구성과 문구는 Notion Day 10 설계서를 따름)
- D1 AI 챗봇: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1009
- D1-1 추가 질문: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=44-1173
- D1-2 지연 안내: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=25-379
- D2 내 추천: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1010
- 주의: Figma 레이어 이름 D1-1(로딩)과 설계서 D1-1(추가 질문)이 겹친다. 이 Change는 설계서 번호를 따른다

## Goals / Non-Goals

**Goals:**
- 대화 상태(D1 / D1-1 / D1L / D1-2)를 한 화면 안에서 명확한 상태 머신으로 다룬다
- 추천 결과(D2 / D2P / D2N)를 응답 데이터만으로 결정한다

**Non-Goals:**
- 자유 대화 이해(자연어 처리). Mock은 정해진 입력 시나리오에 정해진 응답을 돌려준다

## Decisions

### 1. D1 대화는 상태 머신으로 관리
- 상태: `idle`(D1) → `loading`(D1L) → `needMoreInfo`(D1-1) / `delayed`(D1-2) / `done`(→ D2 이동) / `outOfScope`
- 5초 타이머는 요청 시작에 걸고, 응답이 오면 해제한다. 5초가 지나면 `delayed`로 바꾼다 (P-12)
- 형식 오류는 한 번 자동 재요청 후에도 실패하면 `delayed`로 보낸다 (AI 명세 ⑤)
- 대안: 화면마다 boolean 여러 개 → 상태가 겹쳐(로딩 중이면서 지연) 버그가 나기 쉬워 제외

### 2. 응답 → 화면 결정은 한 곳에서
- `recommendations` 개수로 D2(3) / D2P(1~2) / D2N(0)을 고른다. 3개를 넘으면 앞의 3개만 쓴다 (P-03)
- 목록 밖 cert_id는 cert-catalog 규칙대로 미리 뺀다
- 고지 문구 컴포넌트는 D2 레이아웃에 고정으로 넣어, 어떤 상태에서도 빠지지 않게 한다 (P-09)

### 3. 대화와 결과는 app-foundation의 공용 상태(sessionStorage)에 둔다
- D1-2에서 입력 유지, D2 → D3 이동, D3 → D2 복귀에 쓴다

### 4. 컬러 (CLAUDE.md 3)
- AI 말풍선 `#F0F9FF`, 사용자 말풍선은 카드 표면 `#FFFFFF`
- 전송·[다시 시도]·D2N의 다시 추천 버튼은 주 버튼(하늘색 + 진한 글자). 직무·학력 선택 버튼은 보조 버튼
- 제외 목록과 이유는 보조 글자색 `#475569`

### 5. 하루 10회 제한 (P-07)
- 셀 대상: AI 추천 요청 중 D2 결과가 나온 것(정상 응답). D1-1 추가 질문 답, 범위 밖 안내, 실패(D1-2)는 세지 않는다. 실패를 세면 사용자가 손해를 보기 때문이다
- 저장: localStorage에 `{ date: "YYYY-MM-DD", count }` 하나만 둔다. 매일 00:00(KST)에 0으로 돌아간다 (P-07 원문). 날짜는 기기 시간대와 상관없이 한국 시간으로 계산한다. 개인정보는 넣지 않는다 (P-08)
- sessionStorage가 아니라 localStorage인 이유: 탭을 닫았다 열어도 "하루" 기준이 유지되어야 하기 때문이다
- 한도(10)는 설정값 하나로 둔다

## Risks / Trade-offs

- [발표 시연 중 10회를 넘김] → demo-controls 시나리오도 횟수에 들어간다. 시연 전 브라우저 저장소를 비우면 0으로 돌아간다. 시연용 예외를 둘지는 확인 필요
- [브라우저 저장소를 지우면 제한이 풀림] → P-07이 "브라우저 기준"이라 허용 범위다

- [Mock은 입력 문장을 이해하지 못함] → 시연 시나리오 문장(demo-controls)과 몇 가지 키워드로 응답을 고른다. 실제 AI 연동 때 호출 함수만 바꾼다
- [5초 기준과 NFR-01(1분)의 관계 미확정] → P-12 문구대로 5초에 안내만 띄우고 요청은 계속 기다린다. 늦게라도 응답이 오면 D2로 이동한다

## Open Questions

- "관계없음" 버튼을 이번에 넣을지 (proposal 제외 범위 참조). 넣기로 하면 spec에 요구사항을 추가한다
- 하루 10회 초과 안내 문구와 화면 위치 (Day 10에 없음). 정해지기 전에는 D1 AI 말풍선으로 보여 준다
- 전공·직무가 둘 다 빠졌을 때 묻는 순서 (Day 10 D1-1 미확정). 이번에는 전공을 먼저 묻는다. 순서는 Mock 응답(next_question)이 정하므로 바뀌어도 화면 코드는 그대로다
- D2N 안내 문구, D2 Error 화면 문구
