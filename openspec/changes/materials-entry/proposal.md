# Proposal — materials-entry

## Why

교재·강의 수수료는 중요한 수입원인데, `pc-layout`에서 예시 데이터뿐이라는 이유로 입구를 뺐다. 사용자가 되살리고, 버튼 색을 회색 버튼과 다르게 해 달라고 했다 (2026-12-29).

## What Changes

- D3 공부 계획 카드 바로 다음에 교재·강의 카드를 둔다. 버튼은 노란색이다
- 항목이 없는 자격증에는 버튼 대신 고르고 있다는 안내만 둔다
- 예시 항목을 없애고 예스24에서 확인한 책 12권과 인프런에서 확인한 강의 3개(자격증 9개)을 넣는다. 예시는 테스트용 파일로만 남긴다
- 제휴 가입 전이라 "제휴" 표시가 없고, 제휴 항목이 하나도 없으면 안내를 "지금은 수수료를 받지 않는 일반 링크예요."로 바꾼다 (P-10 문구 변경, 사용자 확인 필요)
- GA4 이벤트 `click_materials`, `click_material_item`, `click_material_store`를 이름만 보낸다 (P-08)

### 제외 범위 (Won't)

- 제휴 가입, 순서 규칙(P-10) 변경

## Capabilities

### Modified Capabilities

- `study-materials`
