# Design — excluded-eligibility-timing

## Context

- D2 결과(`src/components/recommendations/recommendation-result.tsx`)는 저장된 추천 결과(`StoredResult = { conditions, response }`)를 읽어 응시 가능 목록과 제외 목록("제외: {이름}" + 이유)을 그린다
- AI 응답 Mock의 제외 이유 중 일부는 이미 시점을 말한다(예: "졸업 예정 학기부터 응시할 수 있어요")
- Day 10 AI 명세: 응시 자격 판정은 운영자가 검수한 규칙(eligibility_result)으로 하고, AI는 그 안에서 문구를 쓴다
- 동기는 proposal.md 참조

Figma 프레임: D2 https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1010 — 사용 한도로 직접 읽지 못함. Day 10 D2 설계서는 "되는 시점(S2) 표시 안 함"으로 적혀 있으나(Should ②가 범위 밖이던 때), KAN-9이 스프린트 2에 들어와 이 Change가 그 부분을 바꾼다. 화면 위치는 기존 제외 목록 안이다.

## Goals / Non-Goals

**Goals:**
- 시점을 AI 문구가 아니라 규칙 데이터에서 가져와 "틀린 시점 0건"(KAN-43)을 테스트로 지킬 수 있게 한다
- AI 응답 형식(Day 10 ③)은 바꾸지 않는다

**Non-Goals:**
- 날짜 계산, 제외 행 이동, 알림

## Decisions

### 1. 응시 자격 규칙 Mock (`src/mocks/eligibility-rules.ts`)
- 항목: `{ certId, educationLevel, availableWhen, approved }`. 제외 이유는 AI 응답의 `reason`을 쓰므로 규칙에는 시점만 둔다(구현 중 단순화). 학력별 한 줄. 정보관리기술사처럼 경력이 핵심인 경우는 학력과 무관한 규칙(`educationLevel: "any"`) 한 줄
- 문구는 Q-Net 기준을 단순화한 예시이며 `// TODO(확인 필요): KAN-39 상위 20개 종목 규칙, 문구 검수 전`을 남긴다
- 시나리오가 재현되도록 승인 전 규칙 1개, 규칙이 없는 조합 1개를 둔다

### 2. 시점 찾기 (`src/lib/eligibility-timing.ts`)
- `findAvailableWhen(certId, conditions)` → `{ kind: "known", text } | { kind: "checking" }`
- 같은 자격증·학력 규칙을 먼저, 없으면 `any` 규칙을 본다. 승인 전·없음·학력 미입력은 `checking`
- 함수는 순수 함수로 두고 D2 컴포넌트는 결과만 그린다

### 3. 제외 이유 문구
- 이유는 지금처럼 AI 응답의 `excluded[].reason`을 쓴다 (AI 명세 그대로)
- Mock 이유에서 시점 표현("~부터 응시할 수 있어요")을 빼고 이유만 남긴다. 시점은 규칙에서만 나오게 해 두 문구가 서로 다르게 말하는 일을 막는다

### 4. 화면
- 제외 행: "제외: {certName}" → 이유 → "응시 가능 시점: {text | 확인 중}"
- 제외 목록을 접었다 펴는 [제외된 자격증 보기] 버튼은 만들지 않고 지금처럼 바로 보여 준다(Day 10 D2 구성: 구분선 아래 제외 목록). PRD US-06의 "제외된 자격증 보기를 누르면"은 확인 필요로 남긴다
- 제외 행은 계속 이동하지 않는다 (기존 TODO 유지, KAN-41)

### 5. 컬러 (CLAUDE.md 3)
- 시점 글자는 `#475569`(text.secondary). "확인 중"은 D3·D4와 같이 경고 글자색 `#B45309`
- 강조색·성공색은 쓰지 않는다(응시 가능으로 오해하지 않게)

## Risks / Trade-offs

- [규칙 문구가 실제 Q-Net 기준과 다를 수 있음] → Mock 예시임을 TODO로 남기고, 고지 문구(P-09 "최종 응시 자격은 시행처에서 확인")가 항상 보인다
- [AI 이유와 규칙 이유가 어긋날 수 있음] → 실제 서비스에서는 이유도 규칙에서 와야 한다. 이번에는 Mock 문구를 맞추고 테스트로 확인한다

## Open Questions

- KAN-40: 시점을 날짜로 할지 조건으로 할지 (날짜면 추가 입력이 필요해 P-08 검토 필요)
- KAN-41: 제외 행을 눌렀을 때 동작, "제외된 자격증 보기" 버튼 필요 여부
- 시점 문구 형식("응시 가능 시점: …")
