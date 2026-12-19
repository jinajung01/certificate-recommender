# Design — cert-direct-ask

## Context

- D0(`src/app/page.tsx`) 하단 채팅칸은 지금 비활성 + "준비 중" 표시다 (app-foundation 이후 2026-12-14 사용자 결정)
- D3(`/certs/[certId]`)는 `?from=home`이면 [←]가 D0으로 간다 (cert-detail-postings `BackLink`)
- Mock 자격증은 5개(`src/mocks/certs.ts`), 공통 Active 버튼(`ActiveButton`)이 있다
- 동기는 proposal.md 참조

Figma 프레임: D0 https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1007 — 사용 한도로 직접 읽지 못함. D0E 프레임은 없다. 구성과 문구는 Notion Day 10 D0 설계서를 따른다.

## Goals / Non-Goals

**Goals:**
- 입력 한 줄 → "이동 / 범위 밖 / 여러 개 / 못 찾음" 네 결과 중 하나로 정해지는 순수 함수로 만들어 테스트하기 쉽게 한다
- 실제 데이터(상위 20개 종목)가 생기면 사전 파일만 바꾸면 되게 한다

**Non-Goals:**
- AI 해석, 오타 교정, 자동완성, D1 챗봇에서의 이름 인식

## Decisions

### 1. 이름 사전 Mock (`src/mocks/cert-aliases.ts`)
- 자격증마다 `{ certId, names: [정식 명칭, 줄임말...] }`. 예: 정보처리기사 → "정처기", 빅데이터분석기사 → "빅분기", 컴퓨터활용능력 1급 → "컴활1급"·"컴활 1급"
- 범위 밖 사전: 국가기술자격이 아닌 자주 묻는 이름 몇 개(어학·국가전문·민간 예시). 화면에는 이름을 다시 보여 주지 않고 안내 문구만 쓴다
- `// TODO(확인 필요): KAN-24 알아들을 이름 범위(정식 명칭·줄임말) 미정`. 줄임말 목록은 예시

### 2. 이름 찾기 (`src/lib/cert-lookup.ts`)
- 입력과 사전 이름을 모두 "공백 제거 + 소문자"로 바꿔 문장 안에 들어 있는지 본다
- 결과: `{ kind: "found", certId } | { kind: "multiple" } | { kind: "out_of_scope" } | { kind: "not_found" } | { kind: "empty" }`
- 우선순위: Mock 자격증 이름을 먼저 본다(국가기술자격이 범위 밖 이름에 섞여도 자격증으로 처리). 자격증이 2개 이상이면 `multiple`. 하나도 없으면 범위 밖 사전을 보고, 그래도 없으면 `not_found`
- 긴 이름이 짧은 이름을 포함하는 경우(예: 나중에 "정보처리산업기사")에 대비해, 긴 이름이 맞은 구간에서는 짧은 이름을 다시 세지 않는다
- `// TODO(확인 필요): KAN-24 우선순위` (여러 개일 때 처리, 범위 밖과 겹칠 때)

### 3. D0 채팅칸 컴포넌트 (`src/components/home/direct-ask.tsx`, 클라이언트)
- D0 페이지는 서버 컴포넌트로 두고 채팅칸만 클라이언트 컴포넌트로 뺀다
- `form` 제출 → `ActiveButton` 잠금 → lookup → `found`면 `router.push("/certs/{id}?from=home")`, 나머지는 채팅칸 바로 위에 안내 한 줄(`role="status"`)
- 입력값은 React 상태에만 둔다. 저장소·로그에 남기지 않는다 (P-08)
- 안내는 입력을 고치면 지운다. 이동할 때는 잠금을 풀지 않는다(이동 중 중복 방지)

### 4. 안내 문구 (임시)
- 범위 밖: "지금은 국가기술자격만 다뤄요" (P-02 확정 문구)
- 못 찾음(D0E): "자격증을 찾지 못했어요. 정확한 자격증 이름으로 다시 적거나, 전공·직무로 추천받아 보세요." + [전공·직무로 자격증 추천받기] 링크 — `// TODO(확인 필요): D0E 문구 미정 (Day 10, KAN-26)`
- 여러 개: "자격증 이름을 하나만 적어 주세요." — `// TODO(확인 필요)`

### 5. 컬러 (CLAUDE.md 3)
- 입력칸·[전송]은 app-foundation의 일반 입력 스타일로 되돌린다 (점선·회색 배경 제거). [전송]은 하늘색 주 버튼 + 진한 글자
- 범위 밖·D0E 안내 글자는 `#475569`(text.secondary). 오류 빨강은 쓰지 않는다(사용자 잘못이 아님)
- 안내 안의 챗봇 링크는 `#0369A1`(color.link)

## Risks / Trade-offs

- [문장 포함 검사라 엉뚱한 단어가 걸릴 수 있음] → Mock 5개라 영향이 작다. 실데이터 때 사전 품질로 관리
- [범위 밖 사전이 끝이 없음] → 사전에 없으면 D0E로 가므로 잘못 이동하는 일은 없다

## Open Questions

- KAN-24: 알아들을 줄임말 범위, 여러 개·범위 밖이 겹칠 때 우선순위
- KAN-26: D0E 문구와 화면, 보조 버튼 문구 변경 내용(현재 "정한 자격증 정보 보기")
- 범위 밖 사전에 둘 이름 목록
