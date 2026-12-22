## MODIFIED Requirements

### Requirement: 범위 밖 질문 안내
국가기술자격도 SQLD·ADsP도 아닌 자격이나 서비스와 관계없는 질문에는 시스템이 "지금은 국가기술자격과 SQLD·ADsP만 다뤄요"를 안내해야 한다 (SHALL, P-02).

#### Scenario: 범위 밖 자격
- **GIVEN** 사용자가 D1에 있는 상태에서
- **WHEN** 응답 status가 out_of_scope이면
- **THEN** AI 말풍선으로 "지금은 국가기술자격과 SQLD·ADsP만 다뤄요"가 보이고, 추천 화면으로 이동하지 않는다

## ADDED Requirements

### Requirement: PM·기획 직무 Mock 추천
희망 직무가 PM·기획 계열이면 시스템은 전공·학력에 따라 추천을 고르고, 학력이 대학교 졸업(예정)이 아니면 응시 제한이 없는 자격증만 추천해야 한다 (SHALL). 추천 순서는 가설이며 실제 AI 연동 때 없앤다.

#### Scenario: 비전공 대학 졸업자
- **GIVEN** 전공이 경영이고 대학교를 졸업한 사용자가
- **WHEN** 희망 직무로 AI PM을 입력하면
- **THEN** SQLD, ADsP, 경영정보시각화능력이 추천된다

#### Scenario: 대학 재학생
- **GIVEN** 컴퓨터공학 전공이고 대학교 재학 중인 사용자가
- **WHEN** 희망 직무로 AI PM을 입력하면
- **THEN** 정보처리기사는 추천에 나오지 않고 제외 목록에 이유와 함께 나온다
