## RENAMED Requirements

- FROM: `### Requirement: 국가기술자격 밖 안내`
- TO: `### Requirement: 범위 밖 자격 안내`

## MODIFIED Requirements

### Requirement: 범위 밖 자격 안내
입력에서 국가기술자격도 SQLD·ADsP도 아닌 자격(어학 시험, 국가전문자격, 민간자격 등)을 찾으면 시스템은 이동하지 않고 "지금은 국가기술자격과 SQLD·ADsP만 다뤄요"를 보여 주어야 한다 (SHALL, P-02). 범위 밖으로 알아볼 이름은 Mock 사전에 둔다.

#### Scenario: 어학 시험
- **GIVEN** 범위 밖 사전에 "토익"이 있는 상태에서
- **WHEN** "토익 점수 올리고 싶어요"를 보내면
- **THEN** D0에 머물고 "지금은 국가기술자격과 SQLD·ADsP만 다뤄요"가 보이며, 입력한 내용은 그대로 남는다

#### Scenario: 범위 밖 이름을 화면에 만들지 않음
- **GIVEN** 범위 밖 안내가 보이는 상태에서
- **WHEN** 화면을 보면
- **THEN** 범위 밖 자격의 상세·일정·추천 등 정보는 어디에도 보이지 않는다 (AI 명세 ②)

