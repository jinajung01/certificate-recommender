# Proposal — study-materials

## Why

시험 준비를 시작한 구직자는 내 시험에 맞는 교재·강의인지 믿고 고르고 싶어 한다 (Day 09 US-05, Day 07 시나리오 C). 이 화면은 서비스의 수익 모델(교재·강의 제휴 수수료, Day 01)과 이어지므로, 제휴임을 숨기지 않고 추천 순서를 수수료와 떼어 놓는 것이 신뢰의 조건이다 (P-10, NFR-04, 가드레일 ② "추천이 광고 같다" 신고 비율). 지금 D4의 [추천 교재·강의 보기]는 "준비 중"으로 막혀 있다.

## What Changes

- D5 교재·강의 추천 화면: 제휴 안내 문구 → 뒤로 → 교재 목록(표지 + 이름 + 자세히 보기) → 강의 목록(썸네일 + 이름 + 자세히 보기) (Day 10 D5)
- 제휴 항목마다 "제휴" 표시, 화면 위 제휴 안내 문구 상시 노출 (P-10, US-05 AC)
- 추천 순서는 운영자가 정한 순서만 따르고 수수료·제휴 여부로 바꾸지 않는다 (P-10)
- [자세히 보기] → 공통 외부 이동 안내 → 판매처 상품 페이지(새 창). 이동할 때 클릭 기록을 남긴다 (KAN-37, 가드레일 ②)
- D5P(교재나 강의 한쪽만 있음 → 있는 영역만), D5N(연결할 교재·강의 없음 → 영역 숨김)
- D4의 [추천 교재·강의 보기]를 "준비 중"에서 D5로 가는 버튼으로 바꾼다
- 교재·강의 Mock 데이터 추가 (D5 / D5P / D5N을 재현할 수 있게)

### 개발 범위 (Must)

- 위 항목 전부 (US-05, KAN-36·KAN-37·KAN-38)

### 제외 범위 (Won't, 이번 Change)

- 실제 제휴처 연동·수수료 정산 (KAN-34, 기획): Mock 링크로 대체
- 자격증별 교재·강의 고르는 기준 (KAN-35, 기획): 운영자 지정 순서 Mock으로 대체
- 가격·평점·리뷰 표시, 장바구니·결제 (Day 10에 없음)
- 실제 표지·썸네일 이미지 (외부 이미지 불러오지 않음, 자리 표시로 대체)
- 클릭 기록의 서버 저장·집계 (백엔드 없음, 브라우저 저장 Mock)
- D4 [다음 회차 →] (이 Change 범위 아님, 계속 "준비 중")

## Capabilities

### New Capabilities

- `study-materials`: 자격증 하나에 맞는 교재·강의 목록을 제휴 표시와 함께 보여 주고, 판매처로 보내며 클릭을 기록하는 동작 (D5, D5P, D5N, D4 → D5 진입)

### Modified Capabilities

- 없음 (exam-prep-info는 아직 메인 명세로 옮겨지지 않았고, D4 버튼 연결은 이 Change의 진입 요구사항으로 적는다)

## Impact

- 새 화면: `/certs/[certId]/materials` (D5)
- D4(`schedule-detail.tsx`)의 [추천 교재·강의 보기] 버튼
- 새 Mock(`src/mocks/materials.ts`)과 클릭 기록(`src/lib/`)
- cert-detail-postings의 외부 이동 안내(ExternalLinkDialog) 재사용

## 출처

- Jira: [KAN-8](https://jinajung01.atlassian.net/browse/KAN-8) — 하위 작업 KAN-34(제휴처·수수료 조건, 기획), KAN-35(고르는 기준·표시 개수, 기획), KAN-36(빈 상태·한쪽만 있을 때 화면, 디자인), KAN-37(D5 구현: 목록·판매처 링크·제휴 안내·클릭 기록, 프론트), KAN-38(QA). 스프린트: KAN 1 스프린트 2
- Notion Day 09 PRD US-05, Should ①, NFR-04, 가드레일 ②, M3: https://app.notion.com/p/430b87bcdf89807a8585ef6ec7fb879d
- Notion Day 10 D5 설계, P-10: https://app.notion.com/p/431b87bcdf89806ebe04c3944f95646c
- Notion Day 07 시나리오 C: https://app.notion.com/p/42cb87bcdf8980a6b2b8c5329c2749ed
- Figma D5: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=1-1013
