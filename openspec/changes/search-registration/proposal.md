# Proposal — search-registration

## Why

2026-12-30 사용자가 구글과 네이버 검색에 자격핏을 등록하기로 했다. 등록할 때 낼 사이트맵이 없었다.

## What Changes

- `/sitemap.xml`: 홈(D0), 추천받기(D1), 자격증마다 상세(D3)와 공부 계획(D4)의 주소를 담는다. 자격증을 더하면 자동으로 늘어난다
- `/robots.txt`: 모든 화면을 읽어도 된다고 알리고 사이트맵 주소를 적는다

### 제외 범위 (Won't)

- 화면 변경, 내 추천(D2, 입력한 조건이 있어야 보임), 교재 목록(D5)
- 구글·네이버 소유 확인 값: 사용자가 값을 주면 따로 넣는다

## Capabilities

### Modified Capabilities

- `app-shell`
