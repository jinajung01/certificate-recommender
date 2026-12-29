## ADDED Requirements

### Requirement: PC 추천 카드 배치
PC(1024px부터)에서 시스템은 추천 카드를 개수에 맞춰 나란히 보여 주어야 한다 (SHALL). 3개는 세 칸, 2개는 두 칸, 1개는 한 칸 전체를 쓴다.

#### Scenario: 3개 추천
- **GIVEN** 추천이 3개인 상태에서
- **WHEN** PC에서 D2가 열리면
- **THEN** 카드 3장이 한 줄에 보인다
