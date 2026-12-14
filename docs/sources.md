# 프로젝트 기획 자료 원본 (Single Source of Truth)

## 1. Notion — 서비스 기획
- 프로젝트 메인 페이지: https://app.notion.com/p/436b87bcdf89817594b6e214c2106529?source=copy_link
- 문제 정의 및 사용자 리서치: Day 03 https://app.notion.com/p/428b87bcdf8980fb8f7ce038c6dfd1a1 (+ Day 02 https://app.notion.com/p/425b87bcdf8980a78495da5a45421607)
- PRD & 서비스 정책서: PRD: Day 09 https://app.notion.com/p/430b87bcdf89807a8585ef6ec7fb879d / 정책서: Day 10 https://app.notion.com/p/431b87bcdf89806ebe04c3944f95646c
- IA & 사용자 시나리오: Day 07 https://app.notion.com/p/42cb87bcdf8980a6b2b8c5329c2749ed
- UT 결과 및 개선 사항(Before/After): Day 08 https://app.notion.com/p/42fb87bcdf898026a334dd2b918f5dce

## 2. Figma — UX/UI 설계 (프레임별 Copy link to selection 권장)
- 와이어프레임: https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/?node-id=0-1
- 프로토타입: https://www.figma.com/proto/uau1sWiHOW6lXnuZumzYRF/?node-id=0-1
- 스토리보드 (5대 상태 포함): https://www.figma.com/design/uau1sWiHOW6lXnuZumzYRF/%EC%A0%9C%EB%AA%A9-%EC%97%86%EC%9D%8C?node-id=97-687&t=QMV4cCe0GLeKQCw0-1
- 디자인 시스템 / 컬러 팔레트: 아직 없음. 와이어프레임은 Simple Design System으로 러프하게 만든 것이라 최종 디자인 기준이 아님 (확정 전까지 확인 필요). 컬러 초안(60:30:10, 강조색 하늘색)은 CLAUDE.md 3번 (2026-12-14)

## 3. Jira — 프로젝트 관리
- 프로젝트 URL: https://jinajung01.atlassian.net/jira/software/projects/KAN
- 프로젝트 Key: KAN
- 백로그: https://jinajung01.atlassian.net/jira/software/projects/KAN/boards/1/backlog
- 개발 대상 스프린트: KAN 1 스프린트 (KAN-4, KAN-5, KAN-7, KAN-10, KAN-49) — https://jinajung01.atlassian.net/jira/software/projects/KAN/boards/1/backlog

## 4. 자료 활용 원칙
- 서비스 정책 및 요구사항은 Notion을 기준으로 한다.
- 화면 구성 및 인터랙션은 Figma를 기준으로 한다.
- 개발 범위, 우선순위 및 진행 상태는 Jira를 기준으로 한다.
- 자료 간 불일치가 발생하면 임의로 결정하지 않고 담당자(사용자)에게 확인한다.

## 5. GitHub · Vercel — 코드와 배포
- 코드 저장소 (GitHub): https://github.com/jinajung01/certificate-recommender
- 배포 (Vercel): 확인 필요 (구현 후 배포 주소 추가)
- 기술 스택: Next.js + TypeScript + Tailwind CSS + shadcn/ui (상세는 CLAUDE.md, openspec/project.md)
- 구현 범위 및 작업 목록은 openspec/changes/ 를 기준으로 한다.
