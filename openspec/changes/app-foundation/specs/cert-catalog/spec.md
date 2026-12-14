# Spec Delta — cert-catalog

## Purpose

화면에 보여 줄 수 있는 자격증과 그 정보의 범위를 정한다. 목록 밖 자격증이나 출처·기준일 없는 정보가 화면에 나오지 않게 하고, Mock 값이 실제 값처럼 보이지 않게 한다.

## ADDED Requirements

### Requirement: 자격증 목록 범위
시스템은 정해진 자격증 목록에 있는 국가기술자격만 화면에 보여 주어야 한다 (SHALL, P-02, AI 명세 ②). 스프린트 1의 Mock 목록은 정보처리기사, 빅데이터분석기사, 컴퓨터활용능력 1급(응시 가능 예시)과 정보관리기술사, 정보보안기사(제외 예시) 5개다.

#### Scenario: 목록 안 자격증
- **GIVEN** Mock 목록에 정보처리기사가 있는 상태에서
- **WHEN** 추천 결과나 상세 화면이 자격증을 보여 주면
- **THEN** 정보처리기사는 정상적으로 표시된다

#### Scenario: 목록 밖 자격증이 응답에 섞임
- **GIVEN** AI 응답(Mock)에 목록에 없는 cert_id가 들어 있는 상태에서
- **WHEN** 화면이 응답을 보여 주면
- **THEN** 목록 밖 항목만 빼고 나머지를 보여 준다 (AI 명세 ⑤)

### Requirement: AI 응답 형식
시스템이 쓰는 AI 응답(Mock 포함)은 Day 10 AI 명세 ③ Output 형식을 따라야 한다 (SHALL): `status`("need_more_info" | "recommended" | "out_of_scope"), `next_question`(need_more_info일 때 field·text·options 0~5개), `recommendations`(cert_id·reason, 0~3개), `excluded`(cert_id·reason, 0개 이상). 고지 문구(P-09)는 응답에 넣지 않고 화면이 붙인다.

#### Scenario: 정상 응답
- **GIVEN** status가 "recommended"이고 recommendations가 3개인 Mock 응답이
- **WHEN** 화면에 전달되면
- **THEN** 화면은 3개의 자격증과 각 reason을 보여 줄 수 있다

#### Scenario: 형식이 깨진 응답
- **GIVEN** 형식을 읽을 수 없는 Mock 응답이
- **WHEN** 화면에 전달되면
- **THEN** 화면은 자격증 목록을 지어내지 않고 실패로 처리한다 (처리 방식은 chatbot-recommendation spec)

### Requirement: 예시 데이터와 기준일 표시
시스템은 일정·응시료 같은 Mock 값을 보여 줄 때 기준일과 출처를 함께 보여 주어야 하며, 실제 값처럼 보이게 해서는 안 된다 (SHALL, P-05, CLAUDE.md 4). 출처·기준일이 없는 값은 보여 주지 않는다.

#### Scenario: 기준일이 있는 값
- **GIVEN** 응시료 Mock 값에 기준일과 출처가 있는 상태에서
- **WHEN** 화면이 응시료를 보여 주면
- **THEN** 기준일과 출처가 함께 보인다

#### Scenario: 기준일이 없는 값
- **GIVEN** 출처나 기준일이 비어 있는 Mock 값이
- **WHEN** 화면이 그 항목을 그리려 하면
- **THEN** 값을 숨기고 "확인 중"으로 표시한다

### Requirement: 개인정보 범위
시스템은 전공·학력·경력·희망 직무 외의 개인정보(학교 이름, 이름, 연락처 등)를 묻거나 저장해서는 안 된다 (SHALL, P-04, P-08).

#### Scenario: 입력 항목 점검
- **GIVEN** 앱의 모든 입력 화면에서
- **WHEN** 입력 항목을 점검하면
- **THEN** 전공·학력·경력·희망 직무 외의 입력칸은 없다
