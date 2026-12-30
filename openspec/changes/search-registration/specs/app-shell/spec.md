## ADDED Requirements

### Requirement: 검색 엔진용 화면 목록
시스템은 누구나 바로 볼 수 있는 화면의 주소를 `/sitemap.xml`로 제공하고, `/robots.txt`에서 그 주소를 알려야 한다 (SHALL). 입력한 조건이 있어야 보이는 화면은 담지 않아야 한다.

#### Scenario: 사이트맵 열기
- **GIVEN** 자격증 목록에 자격증이 있는 상태에서
- **WHEN** 검색 엔진이 `/sitemap.xml`을 열면
- **THEN** 홈, 추천받기, 모든 자격증의 상세와 공부 계획 주소가 있고 내 추천 주소는 없다
