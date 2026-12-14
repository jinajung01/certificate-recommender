# Design — app-foundation

## Context

`src/`는 비어 있다. 기술 스택은 Next.js + TypeScript + Tailwind CSS + shadcn/ui로 정해졌다(CLAUDE.md 1). 백엔드·DB·API 키 없이 Mock으로만 동작하고, Vercel에서 `npm run build`로 배포한다(CLAUDE.md 4). 동기는 proposal.md 참조.

Figma 프레임 (이번 Change)
- D0 홈: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1007
- 참고: Figma는 사용 한도 때문에 직접 읽지 못했다. 화면 구성과 문구는 Notion Day 10 D0 설계서를 따른다.

## Goals / Non-Goals

**Goals:**
- 이후 Change가 화면만 더하면 되도록 레이아웃·탭·토큰·Mock·공통 버튼을 한 번에 준비한다
- 화면 상태(Loading·Error·Empty·Partial)를 Mock으로 재현할 수 있게 데이터 구조를 잡는다

**Non-Goals:**
- 실제 AI 호출, 서버 저장, 회원 로그인
- D0 채팅칸(자격증 바로 묻기) 기능 (KAN-6)

## Decisions

### 1. 라우팅: Next.js App Router, 화면마다 경로 하나
- `/`(D0), `/chat`(D1), `/recommendations`(D2), `/certs/[certId]`(D3), `/certs/[certId]/schedule`(D4)
- D1-1·D1-2·D1L은 D1 안의 상태로 처리한다 (경로를 나누지 않음). Day 10이 이들을 D1의 Partial·Error·Loading으로 정의했기 때문이다
- 대안: 한 페이지에서 상태로 모든 화면 전환 → 뒤로 가기·링크 공유가 안 되어 제외

### 2. 화면 사이 상태: 클라이언트 메모리 + sessionStorage
- 챗봇 입력과 추천 결과는 D2·D3에서 다시 써야 하므로 공용 상태로 둔다. 새로고침에도 남도록 sessionStorage에 둔다
- localStorage는 쓰지 않는다. 개인정보(전공·학력·경력·희망 직무)를 오래 남기지 않기 위해서다 (P-08 30일 삭제 정책보다 짧게 유지)
- 대안: 서버 저장 → 범위 밖(백엔드 없음)

### 3. Mock 데이터: `src/mocks/`에 타입이 있는 고정 데이터
- `certs`(5개: 이름, 종류·등급, 시행처, 응시자격, 시험, 합격 기준, 직무), `postings`(자격증별 우대 공고), `schedules`(자격증별 일정·응시료·공부법 + 기준일·출처·승인 여부), `aiResponses`(시나리오별 AI 명세 ③ JSON)
- 값마다 `baseDate`와 `source`를 두고, 승인 여부(`approved`)로 "확인 중"을 재현한다
- AI 호출은 `getRecommendation(input)` 같은 함수 하나 뒤에 숨기고, Mock 구현이 지연·실패·형식 오류를 흉내 낼 수 있게 한다. 나중에 실제 API로 바꿀 때 화면 코드를 고치지 않기 위해서다
- 구체 값(일정, 응시료, 공고)은 예시다. Figma 프로토타입 값과 맞출지는 Figma를 읽을 수 있을 때 확인한다

### 4. 컬러·폰트: Tailwind 테마에 CLAUDE.md 3 토큰 등록
- 60 `#F8FAFC` 배경 / 30 `#FFFFFF` 카드, `#F0F9FF` AI 말풍선, 보조 버튼 `#F1F5F9`+`#CBD5E1` / 10 주 버튼 `#38BDF8`+글자 `#0F172A`, 탭 밑줄 `#0284C7`, 링크 `#0369A1`
- 글자 `#0F172A`·`#475569`, 상태 컬러(성공·경고·오류, 글자용 진한 값 포함)
- shadcn/ui의 CSS 변수(`--primary` 등)에 위 값을 연결해 컴포넌트가 같은 토큰을 쓰게 한다
- 폰트는 Pretendard를 웹폰트로 불러온다

### 5. Active(중복 클릭 방지): 공통 버튼 하나로 처리
- shadcn/ui Button을 감싼 공통 버튼이 `onClick`이 끝날 때까지(Promise 기준) 스스로 비활성이 되고 처리 중 표시를 한다
- 각 화면이 따로 막지 않게 해서 빠뜨림을 줄인다

## Risks / Trade-offs

- [Figma를 읽지 못해 화면 세부(간격·크기)가 다를 수 있음] → Day 10 구성 순서를 따르고, Figma를 읽을 수 있을 때 비교하는 작업을 tasks에 둔다
- [sessionStorage라 탭을 닫으면 추천 결과가 사라짐] → 저장 기능은 PRD 범위 밖(P-01 예외 조항). 이번에는 받아들인다
- [Pretendard 웹폰트 로딩 지연] → 시스템 폰트를 대체 폰트로 둔다

## Open Questions

- 추천 전에 [내 추천] 탭을 누를 때 보여 줄 화면 (Day 10 미확정)
- D0 채팅칸 처리: 숨김 / 비활성 / 안내 문구 중 선택 (KAN-6 범위)
- [정한 자격증 정보 보기]가 어떤 자격증의 D3를 열지 (자격증 고르는 방법). 정해지기 전에는 Day 07 시나리오 C의 예시인 정보처리기사 D3로 연결한다
