# 요구사항 추적 매트릭스 (RTM)

요구사항(PRD) → Jira → 화면 → 정책 → 구현(openspec) → 검증을 한 줄로 잇는 표다.

- 기준일: 2026-12-14
- 원본: Notion Day 09 PRD, Day 10 화면·정책·AI 명세, Jira KAN 프로젝트, `openspec/changes/`의 Change 6개 (링크는 `docs/sources.md`)
- 자료끼리 다른 곳은 여기서 정하지 않고 맨 아래 "6. 불일치·확인 필요"에 적는다
- 산출물(스펙·태스크·코드)이 바뀌면 이 표의 해당 행도 함께 고친다

## 1. 요구사항 추적표

| US | 요구사항 (요약) | 우선순위 | Jira Story | Jira Epic | 화면 | 정책 | NFR | openspec | 이번 스프린트 | Jira 상태 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US-01 | 챗봇에 전공·직무를 말하면 응시 가능한 자격증 최대 3개와 추천 이유를 보여 준다 | Must | KAN-4 | KAN-11 자격증 추천 | D1, D1-1, D1-2, D1L, D2, D2N, D2P | P-02, P-03, P-04, P-07, P-08, P-09, P-12 | NFR-01, 02, 05, 06 | app-foundation (D0), chatbot-recommendation | ✅ 포함 | 해야 할 일 |
| US-02 | 자격증 상세에서 요약 카드와 우대 공고 예시를 원문 링크와 함께 보여 준다 | Must | KAN-5 | KAN-11 자격증 추천 | D3, D3N, D3P | P-06 | NFR-01 | cert-detail-postings | ✅ 포함 | 해야 할 일 |
| US-03 | 홈에서 자격증 이름으로 바로 물어 상세로 간다 | Should | KAN-6 | KAN-11 자격증 추천 | D0, D0E, D3 | P-02 | — | cert-direct-ask | 스프린트 2 (main 합침 2026-12-18) | 해야 할 일 |
| US-04 | 일정·응시료·공부법을 출처·기준일과 함께 한 화면에서 보여 준다 | Must | KAN-7 | KAN-12 시험 준비 정보 | D4, D4N, D4P | P-05 | NFR-03 | exam-schedule | ✅ 포함 | 해야 할 일 |
| US-05 | 자격증에 맞는 교재·강의를 제휴 표시와 함께 추천한다 | Should | KAN-8 | KAN-12 시험 준비 정보 | D5, D5N, D5P | P-10 | NFR-04 | study-materials | 스프린트 2 (main 합침 2026-12-18) | 해야 할 일 |
| US-06 | 제외된 자격증의 이유와 응시 가능 시점을 보여 준다 | Should | KAN-9 | KAN-13 추천 신뢰 | D2 (제외 목록) | P-03 | NFR-02 | excluded-eligibility-timing | 스프린트 2 (main 합침 2026-12-18) | 해야 할 일 |
| US-07 | 자격증 상세에서 "도움 안 됨"으로 신고한다 | Must | KAN-10 | KAN-13 추천 신뢰 | D3, D3-1, D3-2 | P-11 | NFR-02 | report-not-helpful | ✅ 포함 | 해야 할 일 |
| DEMO-01 | [시연용] 예시 데이터 채우기 버튼 | 시연 (CLAUDE.md 4) | KAN-49 | KAN-11 자격증 추천 | D1 | P-08 | — | demo-controls | ✅ 포함 | 해야 할 일 |
| DEMO-02 | [시연용] 오류 Fallback 체험 토글 → D1-2 | 시연 (CLAUDE.md 4) | KAN-49 | KAN-11 자격증 추천 | D1, D1-2 | P-12 | NFR-05 | demo-controls | ✅ 포함 | 해야 할 일 |

## 1-1. OpenSpec Change와 구현 순서 (2026-12-14 승인)

| 순서 | Change | US / 기능 | Jira Story | 개발 하위 작업 | QA | 화면 | 정책 | Figma | 선행 Change |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | app-foundation | US-01 진입, D0 → D3 진입, 공통 기반 | KAN-4 | — | 빌드·탭·Active 테스트 | D0 | P-01, P-02, P-05, P-08 | 1-1007 | — |
| 2 | chatbot-recommendation | US-01 | KAN-4 | KAN-14, KAN-17 | KAN-18 | D1, D1-1, D1L, D1-2, D2, D2P, D2N | P-02, 03, 04, 09, 12 | 1-1009, 44-1173, 25-379, 1-1010 | 1 |
| 3 | demo-controls | DEMO-01·02 | KAN-49 | KAN-49 | KAN-49 완료 조건 | D1 | P-08, P-12 | 1-1009 | 1, 2 |
| 3 | cert-detail-postings | US-02 | KAN-5 | KAN-22 | KAN-23 | D3, D3N, D3P | P-06 | 1-1011 | 1, 2 |
| 4 | report-not-helpful | US-07 | KAN-10 | KAN-45, KAN-46 | KAN-48 | D3-1, D3-2 | P-11 | 32-1030, 32-1032 | 1, cert-detail-postings |
| 4 | exam-schedule | US-04 | KAN-7 | KAN-31, KAN-32 | KAN-33 | D4, D4N, D4P | P-05 | 1-1012 | 1, cert-detail-postings |

- 같은 순서 번호는 동시에 진행할 수 있다
- Active(중복 클릭 방지)는 app-foundation이 공통 버튼으로 만들고, chatbot-recommendation(D1 전송, D1-1 선택, D1-2 다시 시도)·demo-controls([예시 데이터 채우기])·report-not-helpful(D3-1 사유)이 적용한다
- 이전 단일 Change `mvp-v1-frontend`는 위 6개로 나누어 `openspec/changes/archive/2026-12-14-mvp-v1-frontend-superseded/`로 옮겼다

## 2. 화면 → 요구사항 · 정책

Figma 프레임 링크는 2026-12-14 사용자가 준 "Copy link to selection" 링크다. 상태 화면(D1L, D2N, D3N 등) 프레임은 아직 받지 않았다.

| 화면 | 이름 | 상태 화면 | 요구사항 | 정책 | Figma 프레임 |
| --- | --- | --- | --- | --- | --- |
| D0 | 홈 대시보드 | D0E (화면 없음) | US-01 진입, US-03 | P-01, P-02 | [1-1007](https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1007) |
| D1 | AI 챗봇 | D1L, D1-1(Partial), D1-2(Error) | US-01 | P-03, P-07, P-08 | [1-1009](https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1009) |
| D1-1 | 추가 질문 | — | US-01 | P-04, P-08 | [44-1173](https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=44-1173) |
| D1-2 | 지연 안내 | — | US-01 | P-12 | [25-379](https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=25-379) |
| D2 | 내 추천 | D2N (화면 없음), D2P | US-01, US-06 | P-03, P-09 | [1-1010](https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1010) |
| D3 | 자격증 상세 | D3N (화면 없음), D3P, D3-1 신고, D3-2 감사 안내 | US-02, US-07 | P-06, P-11 | D3 [1-1011](https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1011) · D3-1 신고 [32-1030](https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=32-1030) · D3-2 감사 안내 [32-1032](https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=32-1032) |
| D4 | 일정·비용·공부법 | D4N (화면 없음), D4P | US-04 | P-05 | [1-1012](https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1012) |
| D5 | 교재·강의 추천 | D5N (화면 없음), D5P | US-05 | P-10 | [1-1013](https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1013) |

## 3. 정책 → 화면 · 검증

| 조항 | 정책명 | 화면 | 관련 US | 이번 프론트엔드 적용 | 검증 |
| --- | --- | --- | --- | --- | --- |
| P-01 | 접근 범위 (로그인 없음) | 전체 | 전체 | 적용 | 로그인 없이 D0~D4 이동 |
| P-02 | 서비스 범위 (국가기술자격만) | D0, D1 | US-01, US-03 | 적용 | 범위 밖 입력 → "지금은 국가기술자격만 다뤄요" |
| P-03 | 추천 기준 (최대 3개 + 제외 이유) | D2 | US-01, US-06 | 적용 | KAN-18 AC 테스트 |
| P-04 | 학력 질문 (학교 이름 묻지 않음) | D1-1 | US-01 | 적용 | 학력 버튼 5개, 학교 이름 입력칸 없음 |
| P-05 | 정보 검수·출처 | D4 | US-04 | 적용 | KAN-33 AC 테스트 |
| P-06 | 우대 공고 노출 | D3 | US-02 | 적용 | KAN-23 AC 테스트 |
| P-07 | 무료 사용량 한도 (하루 10회) | D1 | US-01 | 적용 (2026-12-14 포함 결정, 안내 문구 확인 필요) | chatbot-recommendation 4-1.4 |
| P-08 | 개인정보 수집·보관 (30일 삭제) | D1, D1-1 | US-01 | 미적용 (Mock 범위 밖) | — |
| P-09 | 추천 결과 고지 (미노출 시 출시 불가) | D2 | US-01 | 적용 | QA 게이트: D2·D2P·D2N 모두 고지 노출 |
| P-10 | 제휴 표시 | D5 | US-05 | 적용 (스프린트 2, study-materials) | 제휴 안내 상시 노출, 제휴 항목만 "제휴", 순서는 order만 |
| P-11 | 신고 처리 | D3-1, D3-2 | US-07 | 적용 (신고 기록은 Mock) | KAN-48 AC 테스트 |
| P-12 | AI 응답 실패 (5초) | D1-2 | US-01 | 적용 | 지연 Mock → 안내 + 입력 유지 + 다시 시도 |

## 4. 비기능 요구사항 → US

| NFR | 내용 | 관련 US | 이번 프론트엔드에서 |
| --- | --- | --- | --- |
| NFR-01 | 추천 1분 이내, 상세 표시 2초 이내 | US-01, US-02 | Mock이라 실측 의미 적음 |
| NFR-02 | 응시 자격 판정 오류 신고율 상한 | US-01, US-06, US-07 | 판정은 Mock 고정값 |
| NFR-03 | 출처·기준일 표시, 승인 전 "확인 중" | US-04 | 적용 |
| NFR-04 | 제휴 표시, 순서는 수수료와 분리 | US-05 | 적용 (스프린트 2) |
| NFR-05 | AI 실패 시 안내·입력 유지·다시 시도 | US-01 | 적용 (D1-2) |
| NFR-06 | 수집 항목 4개로 한정 | US-01 | 적용 (입력 항목만) |
| NFR-07 | 1인당 월 AI 원가 상한 | US-01 | 범위 밖 |

## 5. 이번 스프린트 Jira 하위 작업 → openspec tasks

KAN 1 스프린트(KAN-4, KAN-5, KAN-7, KAN-10, KAN-49)의 하위 작업. KAN-10과 KAN-49는 2026-12-14에 스프린트에 넣었다. 기획·AI·백엔드 하위 작업은 Mock으로 대체하거나 범위 밖이다.

| Story | 하위 작업 | 담당 영역 | Change · tasks |
| --- | --- | --- | --- |
| KAN-4 | KAN-14 D1, D1-1 화면 수정(학력 질문 버튼) | 기획 | chatbot-recommendation 2.1, 2.2 |
| KAN-4 | KAN-15 상위 20개 종목 응시 자격 규칙 정리 | AI | app-foundation 4.3 (Mock으로 대체) |
| KAN-4 | KAN-16 챗봇 시스템 프롬프트 작성 | 기획 | 범위 밖 (실제 AI 연동 없음) |
| KAN-4 | KAN-17 추천 결과 처리와 실패 처리(지연·파싱 실패·0개) | 디자인·프론트 | chatbot-recommendation 1.2, 3.1~3.3, 5.1 |
| KAN-4 | KAN-18 AC 테스트: 1분 이내, 최대 3개, 제외 이유 | QA | chatbot-recommendation 6.1, 6.2 |
| KAN-5 | KAN-19 공고 수집 기준 정하기 | 기획 | 범위 밖 |
| KAN-5 | KAN-20 AI로 우대 공고 후보 찾기 | AI·개발 | app-foundation 4.2 (Mock으로 대체) |
| KAN-5 | KAN-21 공고 확인·승인 | 디자인 | 범위 밖 |
| KAN-5 | KAN-22 D3 직무·공고 목록, 외부 이동 안내, "근거 부족" | 프론트 | cert-detail-postings 1.1, 2.1, 2.2 |
| KAN-5 | KAN-23 AC 테스트: 3초 이내, 공고 최대 3개, 원문 링크 | QA | cert-detail-postings 4.1~4.3 |
| KAN-7 | KAN-29 상위 20개 종목 일정·응시료·공부법 정리 + 출처 | 기획 | app-foundation 4.2 (Mock으로 대체) |
| KAN-7 | KAN-30 운영자 검수 절차와 갱신 주기 | 기획 | 범위 밖 |
| KAN-7 | KAN-31 출처 표시 위치 + "확인 중" 상태 화면 | 디자인 | exam-schedule 2.1, 2.2 |
| KAN-7 | KAN-32 일정·비용·공부법 화면 구현 | 프론트 | exam-schedule 1.1, 1.3, 1.4 |
| KAN-7 | KAN-33 AC 테스트: 출처·기준일, "확인 중", 접수 링크 | QA | exam-schedule 4.1~4.3 |
| KAN-10 | KAN-44 신고 처리 흐름 정하기 | 기획 | 범위 밖 |
| KAN-10 | KAN-45 "도움 안 됨" 버튼 위치 확인 | 디자인 | report-not-helpful 1.1 |
| KAN-10 | KAN-46 신고 팝업(사유 3개) → 감사 안내 1.5초 | 프론트 | report-not-helpful 1.2, 2.2 |
| KAN-10 | KAN-47 신고 저장 + 신고율 집계 | 백엔드 | report-not-helpful 2.1 (Mock으로 대체) |
| KAN-10 | KAN-48 AC 테스트: 확인 → 접수 → 기록, 버튼 위치 혼동 없음 | QA | report-not-helpful 3.1, 3.2 |
| KAN-49 | (하위 작업 없음) | 프론트 | demo-controls 전체 |

## 6. 불일치·확인 필요

자료끼리 내용이 다른 곳이다. 임의로 정하지 않고 담당자(사용자)에게 확인한다.

1. **KAN-10 범위 (결정됨, 2026-12-14)**: 이번 구현 범위에 넣고, Jira KAN 1 스프린트와 `docs/sources.md`에도 반영했다.
2. **기술 스택 (결정됨, 2026-12-14)**: Next.js + TypeScript + Tailwind CSS + shadcn/ui. `docs/sources.md`, `CLAUDE.md`, `openspec/project.md`를 맞췄다.
3. **상세 표시 시간**: PRD US-02 AC와 openspec spec은 3초, PRD NFR-01은 2초다 (둘 다 근거 확인 필요).
4. **우대 공고 개수**: PRD US-02는 3개, Day 10 D3·P-06은 프로토타입 2개 (고정 여부 확인 필요).
5. **D4 출처 표시**: P-05·NFR-03은 출처 표시를 요구하지만 Day 10 D4 설계에는 출처 위치가 없다 (KAN-31에서 처리 예정).
6. **화면이 없는 상태**: D0E, D2N, D3N, D4N, D5N, 하루 10회 초과 안내(P-07)는 Figma 화면이 없다.
7. **"아직 모르겠어요" 선택 시 추천 기준** (D1-1, P-03): 확정 전.
8. **Figma 레이어 번호**: 피그마 D1-1(로딩)과 설계서 D1-1(추가 질문)이 겹친다.
9. **시연용 기능 (DEMO-01·02)**: CLAUDE.md 4에서 정했고 Notion 기획 문서에는 없다. 위치는 D1 챗봇 안, 배포본에도 노출로 결정했고 Jira KAN-49를 만들었다(2026-12-14). KAN-49도 KAN 1 스프린트에 넣었다.
10. **Active(중복 클릭 방지) (결정됨, 2026-12-14)**: Notion·Jira에 없는 규칙이다. 5대 상태(Default·Loading·Error·Empty·Partial)는 그대로 두고, 요청을 보내는 버튼의 상태로 추가한다. 대상: D1 전송, D1-1 선택 버튼, D1-2 다시 시도, D3-1 신고 사유, [예시 데이터 채우기]. 이유: 중복 요청은 P-07 하루 10회 한도와 신고율(가드레일 ②)을 틀어지게 한다.
11. **KAN-4 완료 조건 없음**: Jira KAN-4 설명이 비어 있다. chatbot-recommendation은 PRD US-01을 기준으로 썼다.
12. **D4 [추천 교재·강의 보기]**: 연결할 D5(KAN-8)가 스프린트 밖이다. 숨김 / "준비 중" 확인 필요 (exam-schedule).
13. **D0 보조 버튼·채팅칸 (보조 버튼 결정됨, 2026-12-14)**: [정한 자격증 정보 보기] → D3로 연결한다. 어떤 자격증을 열지는 확인 필요(임시: 정보처리기사). 채팅칸은 KAN-6 범위라 처리 방식 확인 필요 (app-foundation). → 채팅칸은 cert-direct-ask(스프린트 2)에서 구현, 2026-12-18 main에 합침 → 2026-12-29 보조 버튼을 뺌. 이름으로 묻는 칸이 대신한다 (`home-refresh`)
14. **"관계없음" 버튼 (결정됨, 2026-12-14)**: PRD Must ⑤·Day 07 시나리오 A에는 있고 Day 10·Jira에는 없다. Day 10에서 "도움 안 됨" 하나로 합쳐졌다고 보고, "관계없음"(추천이 내 상황과 안 맞음)은 D3-1 신고 사유 "직무가 저와 맞지 않아요"로 통합한다. 따라서 Must ⑤는 report-not-helpful로 충족한다. 위치는 처음 기획의 D2(추천 결과)가 아니라 D3(자격증 상세)다.
15. **하루 10회 제한(P-07) (결정됨, 2026-12-14)**: 이번 범위에 넣는다 (chatbot-recommendation). 담당 Jira 카드가 없어 KAN-4에 묶었다. 초과 안내 문구는 확인 필요.
16. **IA 차이**: Day 07은 "자격증이 쓰이는 직무"가 별도 화면이고 Day 09·10 새 IA는 D3에 합쳤다. Change는 새 IA를 따른다. 시나리오 C(바로 D4 vs D3)도 다르다 (KAN-6 범위).
17. **Figma 미조회**: 사용 한도로 와이어프레임·스토리보드를 직접 읽지 못했다. 각 Change tasks에 Figma 대조 작업을 남겼다. → 2026-12-19 D0·D2·D3·D4는 대조함(22번). D5(1-1013)는 Figma 무료 한도로 아직 못 읽음
18. **D1L·D1-2 보충 안내 (2026-12-14 사용자 요청, Day 10에 없음)**: D1L에 처리 단계 문구 3개(지난 시간에 따라 바뀜)와 "보통 몇 초 안에 끝나요. 5초가 지나면 다시 시도할 수 있게 알려 드려요."를 넣었다. D1-2는 P-12 문구를 그대로 두고 그 아래에 이유(5초 초과 / 답변 형식 오류)와 [다시 시도]가 하는 일을 덧붙였다. 정책서·화면 설계에 반영할지 확인 필요.
19. **Day 10 D2 "되는 시점 표시 안 함" vs KAN-9**: Day 10 D2 설계서는 Should ②가 범위 밖이던 때 시점을 표시하지 않기로 적었다. KAN-9가 스프린트 2에 들어와 excluded-eligibility-timing이 시점을 조건 문장으로 표시한다(날짜 계산은 P-08 때문에 하지 않음). 표시 방식은 KAN-40 확인 필요.
20. **스프린트 2 Change 분리 (2026-12-14) → main 합침 (2026-12-18, 사용자 결정)**: KAN-6·8·9(모두 Should)는 처음에 `sprint-2` 브랜치에만 두었다. 2026-12-18 main에 합쳤다. Must 4개는 그대로이고, Should 3개는 스프린트 2로 구분해 둔다 (기획 패키지 점검 ② Must vs Won't 경계).
21. **AI 3장면 보강 (2026-12-18 사용자 요청, 13일차 과제 "AI 3장면" 기준, Day 10에 없음)**: D1L에 [취소](요청 중단, 보낸 글을 입력칸에 되돌림, P-07 횟수 안 셈). D2에 상태 배지("응시 자격 확인됨"/"응시 가능 없음". AI 응답에 확신도 값이 없어 점수는 만들지 않음), 조건 3줄 요약(전공·희망 직무·학력·경력, P-08 항목만), [결과 복사](추천·제외·P-09 고지 포함) + 2초 토스트. D1-2에 P-12 문구는 그대로 두고 대체 수단 [Q-Net에서 직접 찾아보기](외부 이동 안내 거침)를 덧붙임. 정책서·화면 설계에 반영할지 확인 필요. OpenSpec Change `ai-scenes-polish`로 기록(2026-12-19).
22. **Figma 와이어프레임 대조 (2026-12-19, 배포본 393px)**: 와이어프레임은 회색 초안이라 색·글꼴 차이는 적지 않는다. 다섯 화면 모두 393px에서 가로 스크롤 없음(scrollWidth 393).
    - **D0 (1-1007)**: 제목·안내·"국가기술자격만 다뤄요"·버튼 2개·채팅칸 구성 같음. 웹은 제목 위에 "자격핏 JAGYEOK FIT"을 더했고, 채팅칸 보내기 버튼이 화살표 아이콘이 아니라 [전송] 글자다.
    - **D2 (1-1010)**: 안내 문구·추천 3개·제외 목록·P-09 고지 같음. 웹은 21번 보강(조건 요약 카드, 상태 배지, [결과 복사])이 더 있고, 항목 앞 별 아이콘 대신 오른쪽 화살표다(즐겨찾기는 Won't ①과 겹쳐 만들지 않음). 제외 행에 "응시 가능 시점"이 붙는다(19번, KAN-9). 추천 순서·제외 개수는 Mock 값에 따라 다르다.
    - **D3 (1-1011)**: 뒤로 가기·안내·요약 카드(시행·응시자격·시험·합격·직무)·[일정·비용·공부법 보기]·우대 공고 같음. 웹은 요약 카드에 기준일·출처 줄을 더했고(P-05), 공고는 Mock 3개에 [공고 ↗] 링크다(4번).
    - **D4 (1-1012)**: 원서접수·시험일정·비용·공부법(펼침) 구성 같음. 웹은 항목마다 출처를 붙였고(5번, P-05), [다음 회차 →]는 "준비 중"으로 막아 두었다. 데이터 형식에 실기 시험일·실기 응시료 칸이 없어 필기만 보인다 (확인 필요).
    - **D5 (1-1013)**: 미대조 (17번). 웹은 위쪽 제휴 안내 문구, 교재 3개·강의 2개, 제휴 항목에만 "제휴" 표시(P-10).
23. **OpenSpec 보관 (2026-12-19)**: 배포된 Change 10개(9개 + ai-scenes-polish)를 `openspec/changes/archive/2026-12-19-*`로 보관하고 요구사항을 `openspec/specs/`에 합쳤다. study-materials 5.5(D5 Figma 대조)만 열린 채 보관했다 (17번).
24. **소프트 런칭 범위 변경 (결정됨, 2026-12-22)**: 처음 기획(P-02 국가기술자격만)은 그대로 남기고, 소프트 런칭부터 국가공인 민간자격인 SQLD·ADsP도 다룬다. Notion Day 10에는 "소프트 런칭 변경" 표로 추가했다. 상세 데이터를 채울 자격증은 7개(SQLD, ADsP, 경영정보시각화능력, 사회조사분석사 2급, 빅데이터분석기사, 정보처리기사, 컴퓨터활용능력 1급)다. 확인 필요: ① SQLD·ADsP·빅데이터분석기사 일정·응시료 원문 대조 ② 새 공부법 초안 검수(2026-12-27 승인 완료, 칸 제목은 "공부 시작하기") ③ 실기 시험일·실기 응시료를 D4에 보일지(22번) ④ PM·기획 직무 추천 순서(지금은 규칙으로 정한 가설). 자세한 내용은 `openspec/changes/soft-launch-certs`.
25. **소프트 런칭 범위 추가 변경 (결정됨, 2026-12-27)**: 범위를 국가공인 민간자격까지 넓히고 7개(GTQ, GTQi, 리눅스마스터 2급, 네트워크관리사 2급, SQLP, ADP, AICE Associate)를 간단 정보로 더했다. 범위 문구는 "국가기술자격과 국가공인 민간자격을 다뤄요"다. 확인 필요: 시험 방식·합격 기준·응시 자격의 시행처 원문 대조, 추천 순서 검수.
26. **자격증 15개 추가 (2026-12-28 사용자 요청)**: 32개로 늘렸다. 국가기술자격 일정은 고용노동부 공고 제2026-518호, 과목·응시료·응시 자격은 Q-Net과 시행처 안내에서 옮겼다. 빅데이터분석기사 일정·응시료와 SQLD·ADsP 응시료도 채웠다. 확인 필요: 새 공부법 초안 12개 검수, 직무별 추천 순서 검수, SQLD·ADsP 2027년 일정, TESAT 개인 응시료, AICE Associate 응시 자격, 경영정보시각화능력 2027년 시험일.
