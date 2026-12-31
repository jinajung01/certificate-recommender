import {
  malformedResponse,
  needEducation,
  needMajor,
  needTargetJob,
  outOfScope,
} from "@/mocks/aiResponses";
import { moreByRules, recommendByRules } from "@/mocks/recommend-rules";
import type { CertReason, RecommendationInput } from "@/mocks/types";

/**
 * AI 호출을 감싸는 함수 하나 (app-foundation design 3).
 * 지금은 Mock이 응답한다. 실제 AI로 바꿀 때 이 파일만 고치고 화면 코드는 그대로 둔다.
 * 반환값은 아직 검사하지 않은 원본(unknown)이다. 화면은 parseAiResponse로 읽는다.
 */

/** Mock 동작: 정상 / 응답하지 않음(5초 넘게 지연) / 형식 오류 */
export type MockBehavior = "normal" | "hang" | "malformed";

export type RequestOptions = {
  behavior?: MockBehavior;
  /** 정상 응답까지 걸리는 시간(ms). 로딩(D1L)을 보여 주기 위한 값 */
  latencyMs?: number;
  /** 다시 시도·화면 이동 때 이전 요청을 버리기 위한 신호 */
  signal?: AbortSignal;
};

export const DEFAULT_LATENCY_MS = 1200;

export class RequestAbortedError extends Error {
  constructor() {
    super("요청이 취소되었습니다");
    this.name = "RequestAbortedError";
  }
}

/** 범위 밖 예시 키워드 (P-02). 실제로는 AI가 판단한다 */
const OUT_OF_SCOPE_KEYWORDS = ["토익", "토플", "공무원", "변호사", "회계사", "운전면허"];

/**
 * 입력으로 Mock 응답을 고른다.
 * TODO(확인 필요): 실제 AI 연동 전까지는 정해 둔 규칙과 몇 가지 키워드로만 고른다 (chatbot-recommendation design)
 */
export function pickMockResponse(input: RecommendationInput): unknown {
  const text = [input.user_message, input.major, input.target_job].filter(Boolean).join(" ");
  if (OUT_OF_SCOPE_KEYWORDS.some((k) => text.includes(k))) return outOfScope;
  // 둘 다 빠지면 전공을 먼저 묻는다 (chatbot-recommendation design, Day 10 D1-1 순서 미확정)
  if (!input.major?.trim()) return needMajor;
  if (!input.target_job?.trim()) return needTargetJob;
  if (!input.education_level) return needEducation;

  return recommendByRules(input);
}

/**
 * [다른 추천 더 보기]의 후보 (more-recommendations). 이미 보여 준 추천과 제외한 자격증은 빼고 돌려준다.
 * 저장된 조건으로 바로 고르므로 새 요청이 아니다. 하루 횟수(P-07)에도 넣지 않는다
 */
export function moreRecommendations(conditions: Omit<RecommendationInput, "user_message">, seen: readonly string[]): CertReason[] {
  if (!conditions.major || !conditions.target_job || !conditions.education_level) return [];
  return moreByRules({ user_message: "", ...conditions }, seen);
}

export function requestRecommendation(
  input: RecommendationInput,
  { behavior = "normal", latencyMs = DEFAULT_LATENCY_MS, signal }: RequestOptions = {},
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new RequestAbortedError());
      return;
    }
    // hang: 응답이 오지 않는 상황. 화면이 5초 뒤 D1-2를 띄우는지 확인하는 데 쓴다 (P-12)
    if (behavior === "hang") {
      signal?.addEventListener("abort", () => reject(new RequestAbortedError()), { once: true });
      return;
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve(behavior === "malformed" ? malformedResponse : pickMockResponse(input));
    }, latencyMs);
    function onAbort() {
      clearTimeout(timer);
      reject(new RequestAbortedError());
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}
