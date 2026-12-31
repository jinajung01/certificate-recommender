## ADDED Requirements

### Requirement: 추천 카드의 자세히 보기
시스템은 추천 카드마다 "자세히 보기"를 카드 오른쪽 아래의 하늘색 글자와 화살표로 보여 주어야 한다 (SHALL). 카드의 어느 곳을 눌러도 상세로 이동하고 `click_recommendation`은 한 번만 보낸다.

#### Scenario: 버튼을 누름
- **GIVEN** 추천이 1개 이상인 상태에서
- **WHEN** 카드의 "자세히 보기"를 누르면
- **THEN** 그 자격증의 상세가 열리고 `click_recommendation`이 한 번 기록된다
