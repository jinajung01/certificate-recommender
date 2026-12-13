# 자격증 추천 웹앱 (기획 문서)

지금 내 조건으로 응시할 수 있는 자격증을 골라 주고, 그 자격증이 쓰이는 직무·시험 일정·응시료·공부법·교재와 강의까지 한 번에 알려 주는 웹앱의 기획 문서 저장소입니다.

## 풀려는 문제

구직자는 내 조건으로 응시할 수 있고 채용에 도움이 되는 자격증인지 확인할 방법이 없어, 기준 한두 가지로 고르고 정보는 여러 곳에서 따로 찾는다. (Day 03 POV)

## 서비스 범위 (v0.1)

- 국가기술자격 중심, 상위 종목부터 시작
- 로그인 없이 사용
- 추천은 응시 가능한 자격증 최대 3개 + 제외된 자격증과 이유
- 응시 자격 최종 판정은 시행처에서 확인하도록 안내

## 관련 링크

| 구분 | 링크 | 비고 |
| --- | --- | --- |
| 화면 설계 (Figma) | [디자인 파일](https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF) | 공유 설정에 따라 열람 권한 필요 |
| 프로토타입 (Figma) | [프로토타입](https://www.figma.com/proto/uau1sWiHOW6lXnuZumzYRF) | 공유 설정에 따라 열람 권한 필요 |
| 백로그 (Jira) | [백로그](https://jinajung01.atlassian.net/jira/software/projects/KAN/boards/1/backlog) | 비공개, 초대 필요 |

## 저장소 구조

```
certificate-recommender/
├── CLAUDE.md                     프로젝트 규칙 · 디자인 토큰 · Mock/금지 원칙
├── openspec/
│   ├── config.yaml               OpenSpec 설정 (openspec init으로 생성)
│   ├── project.md                서비스 개요 · POV · 기술 스택 · 제약 조건
│   └── changes/
│       └── mvp-v1-frontend/
│           ├── proposal.md       Why · Must 5개 · Should · Won't
│           ├── spec.md           화면 5대 상태 · 정책 · AC
│           └── tasks.md          구현 체크리스트 (Jira KAN-4·5·7·10)
├── docs/                         기획 원문 (노션 Day 01~11)
├── src/                          프론트엔드 구현 코드 (기술 스택 확인 필요)
├── .claude/skills/               Claude Code용 OpenSpec 명령
└── .agents/skills/               다른 도구용 OpenSpec 명령
```
