## ADDED Requirements

### Requirement: 직무 질문과 트랙 읽기
시스템은 직무 버튼에 없는 직무도 직접 쓸 수 있다고 안내하고, "트랙"을 붙여 쓴 직무를 읽어야 한다 (SHALL).

#### Scenario: 트랙만 씀
- **GIVEN** D1에서
- **WHEN** 사용자가 "AI 엔지니어 트랙"을 보내면
- **THEN** 희망 직무를 AI 엔지니어로 읽는다

#### Scenario: 듣는 과정과 하고 싶은 일이 다름
- **GIVEN** D1에서
- **WHEN** 사용자가 "PM 트랙인데 마케팅 희망"을 보내면
- **THEN** 희망 직무를 마케팅으로 읽는다
