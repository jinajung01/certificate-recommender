import type { AiResponse, NextQuestion } from "@/mocks/types";

/**
 * D1 대화 상태 머신 (chatbot-recommendation design 1).
 * idle(D1) → loading(D1L) → needMoreInfo(D1-1) / delayed(D1-2) / done(→ D2) / outOfScope
 * limitReached: 하루 10회 초과 (P-07)
 */
export type ChatPhase = "idle" | "loading" | "needMoreInfo" | "delayed" | "done" | "outOfScope" | "limitReached";

export type ChatMessage =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "ai"; kind: "text"; text: string }
  | { id: number; role: "ai"; kind: "question"; question: NextQuestion }
  | { id: number; role: "ai"; kind: "delay"; text: string; reason: DelayReason };

export type ChatState = {
  phase: ChatPhase;
  messages: ChatMessage[];
  /** 지금 답을 기다리는 추가 질문 (needMoreInfo일 때) */
  question: NextQuestion | null;
  nextId: number;
};

/* Day 10 노출 문구 */
export const GREETING =
  "전공과 목표 직무를 알려 주세요. 경력이 있다면 함께 적어 주시면 더 정확하게 추천해 드려요.";
/**
 * 누르면 그대로 보내지는 예시 문장 (chat-example-tap). 첫 문장은 입력칸 안내와 같다.
 * 추천되는 3개 모두 시험일(또는 상시 접수), 응시료, 공부법, 교재, 강의가 채워진 문장만 둔다 (2026-12-29 사용자 요청).
 * 2026-12-30부터 이 문장에 SQLD가 나온다. SQLD의 2027년 시험일만 공지 전이라 "확인 중"이다 (job-question).
 * 학력에 따라 추천이 달라지므로 학력까지 적는다. 조건에 맞는 문장이 늘면 더한다
 */
export const EXAMPLE_MESSAGES = ["컴퓨터공학 전공, 데이터 분석 직무 희망, 대학교 졸업"] as const;
export const EXAMPLE_LABEL = "예시로 해 보기";
export const EXAMPLE_HELP_TEXT = "누르면 바로 보내져요. 내 조건은 아래에 직접 써 주세요.";
export const INPUT_PLACEHOLDER = `예: ${EXAMPLE_MESSAGES[0]}`;
export const DELAY_TEXT = "답변이 늦어지고 있어요. 입력한 내용은 그대로 있으니 다시 시도해 주세요.";

/**
 * D1-2 보충 안내: 왜 멈췄는지와 [다시 시도]를 누르면 어떻게 되는지 (2026-12-14 사용자 요청).
 * P-12 문구(DELAY_TEXT)는 바꾸지 않고 그 아래에 덧붙인다.
 * TODO(확인 필요): Day 10 D1-2에 없는 문구. 정책서·화면 설계에 반영할지 기획 확인
 */
export type DelayReason = "timeout" | "invalid";
export const DELAY_REASON_TEXT: Record<DelayReason, string> = {
  timeout: "AI가 5초 안에 답하지 못했어요.",
  invalid: "AI 답변을 제대로 받지 못했어요.",
};
export const DELAY_HELP_TEXT =
  "잠깐 접속이 몰리거나 연결이 느릴 때 생길 수 있어요. [다시 시도]를 누르면 입력한 내용으로 다시 물어봐요.";
/**
 * D1-2 대체 수단 (2026-12-18 사용자 요청, 13일차 "AI 오류 Fallback" 기준).
 * TODO(확인 필요): Day 10 D1-2에 없는 문구·버튼. 정책서 P-12·화면 설계에 반영할지 기획 확인
 */
export const QNET_URL = "https://www.q-net.or.kr/";
export const FALLBACK_HELP_TEXT = "기다리기 어렵다면 시행처 Q-Net에서 직접 찾아볼 수도 있어요.";
export const FALLBACK_LINK_TEXT = "Q-Net에서 직접 찾아보기";

/**
 * D1L [취소] 뒤 안내 (2026-12-18 사용자 요청, 13일차 "AI 대기" 기준). 입력한 글은 입력칸에 돌려놓는다.
 * TODO(확인 필요): Day 10 D1L에 없는 문구. 화면 설계에 반영할지 기획 확인
 */
export const CANCEL_TEXT = "추천을 멈췄어요. 입력한 내용은 입력칸에 그대로 돌려놓았어요.";
export const OUT_OF_SCOPE_TEXT = "지금은 국가기술자격과 국가공인 민간자격을 다뤄요";
// TODO(확인 필요): P-07 초과 안내 문구 미정 (Day 10에 화면 없음). 정해지기 전 임시 문구
export const LIMIT_TEXT = "오늘은 추천을 10번 모두 받았어요. 내일 다시 이용해 주세요.";

export type ChatEvent =
  | { type: "SEND"; text: string }
  | { type: "RETRY" }
  | { type: "DELAYED" }
  | { type: "FAILED" }
  | { type: "RESPONSE"; response: AiResponse }
  | { type: "LIMIT" }
  | { type: "CANCEL" };

export const initialChatState: ChatState = {
  phase: "idle",
  messages: [{ id: 0, role: "ai", kind: "text", text: GREETING }],
  question: null,
  nextId: 1,
};

function push(state: ChatState, message: Omit<ChatMessage, "id"> & Record<string, unknown>): ChatState {
  return {
    ...state,
    messages: [...state.messages, { ...message, id: state.nextId } as ChatMessage],
    nextId: state.nextId + 1,
  };
}

function withoutDelay(state: ChatState): ChatState {
  const messages = state.messages.filter((m) => !(m.role === "ai" && m.kind === "delay"));
  return { ...state, messages };
}

export function chatReducer(state: ChatState, event: ChatEvent): ChatState {
  switch (event.type) {
    case "SEND":
      return { ...push(withoutDelay(state), { role: "user", text: event.text }), phase: "loading", question: null };

    case "RETRY":
      return { ...withoutDelay(state), phase: "loading", question: null };

    case "DELAYED":
    case "FAILED":
      // 5초 초과 또는 형식 오류 2회: 입력(사용자 말풍선)은 그대로 두고 안내 (P-12)
      if (state.phase !== "loading") return state;
      return {
        ...push(state, {
          role: "ai",
          kind: "delay",
          text: DELAY_TEXT,
          reason: event.type === "DELAYED" ? "timeout" : "invalid",
        }),
        phase: "delayed",
      };

    case "RESPONSE": {
      const base = withoutDelay(state);
      const { response } = event;
      if (response.status === "need_more_info" && response.next_question) {
        return {
          ...push(base, { role: "ai", kind: "question", question: response.next_question }),
          phase: "needMoreInfo",
          question: response.next_question,
        };
      }
      if (response.status === "out_of_scope") {
        return { ...push(base, { role: "ai", kind: "text", text: OUT_OF_SCOPE_TEXT }), phase: "outOfScope" };
      }
      return { ...base, phase: "done", question: null };
    }

    case "CANCEL":
      // D1L [취소]: 로딩 중일 때만. 하루 10회는 세지 않는다 (P-07: D2 결과가 나온 요청만 셈)
      if (state.phase !== "loading") return state;
      return { ...push(state, { role: "ai", kind: "text", text: CANCEL_TEXT }), phase: "idle", question: null };

    case "LIMIT":
      return { ...push(state, { role: "ai", kind: "text", text: LIMIT_TEXT }), phase: "limitReached" };
  }
}

/** 응시 가능 개수로 D2 / D2P / D2N을 고른다 (design 2). 3개를 넘으면 앞의 3개만 쓴다 (P-03) */
export const MAX_RECOMMENDATIONS = 3;

export function resultScreen(response: AiResponse): "D2" | "D2P" | "D2N" {
  const n = Math.min(response.recommendations.length, MAX_RECOMMENDATIONS);
  if (n === 0) return "D2N";
  if (n < MAX_RECOMMENDATIONS) return "D2P";
  return "D2";
}
