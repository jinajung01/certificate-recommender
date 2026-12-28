# Proposal — desktop-web

## Why

지금은 PC 브라우저에서도 440px 너비의 휴대폰 화면이 가운데에 보인다. 2026-12-28에 사용자가 웹(PC) 버전을 요청했다.

## What Changes

- 화면 너비: 휴대폰 440px(그대로), 태블릿(768px부터) 640px, PC(1024px부터) 1040px
- PC 머리말: 서비스명, 탭, [서비스 소개 보기]를 한 줄로 보여 준다
- PC에서 두 칸으로 나누는 화면: D0, D2, D3, D4, D5. D1은 대화가 읽기 쉽게 760px 한 칸으로 둔다
- 휴대폰 화면의 모양, 문구, 읽는 순서는 바꾸지 않는다

### 제외 범위 (Won't)

- 새 기능, 새 문구, PC 전용 주소나 앱
- Figma PC 프레임 (Figma는 393×852 기준만 있음)

## Capabilities

### Modified Capabilities

- `app-shell`
