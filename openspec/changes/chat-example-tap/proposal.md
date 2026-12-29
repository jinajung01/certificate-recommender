# Proposal — chat-example-tap

## Why

2026-12-29 사용자가 추천받기 화면의 예시 문장을 누르면 그 문장으로 바로 추천받을 수 있게 해 달라고 했다. 지금은 입력칸 안의 흐린 안내 글이라 눌러도 글쓰기만 시작된다.

## What Changes

- 입력칸 위에 "예시로 해 보기"와 예시 문장 버튼 3개를 둔다. 누르면 그 문장이 바로 보내진다
- 대화를 시작하기 전에만 보이고, 한 번 보내면 사라진다
- 입력칸을 누르는 동작과 학력 질문은 그대로다

### 제외 범위 (Won't)

- 추천 규칙, 다른 화면

## Capabilities

### Modified Capabilities

- `cert-recommendation`
