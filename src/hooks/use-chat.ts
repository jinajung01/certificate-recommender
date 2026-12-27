"use client";

import { useCallback, useReducer, useRef } from "react";
import { useRouter } from "next/navigation";
import { requestRecommendation, RequestAbortedError, type MockBehavior } from "@/lib/ai";
import { parseAiResponse } from "@/lib/catalog";
import { chatReducer, initialChatState } from "@/lib/chat-machine";
import { extractConditions, mergeConditions, type Conditions } from "@/lib/extract";
import { saveResult } from "@/lib/session-store";
import { canRecommend, recordRecommendation } from "@/lib/usage-limit";
import type { AiResponse, RecommendationInput } from "@/mocks/types";

/** 답변이 이 시간을 넘기면 D1-2 지연 안내 (P-12) */
export const DELAY_MS = 5000;

type UseChatOptions = {
  /** Mock 동작. demo-controls의 [오류 Fallback 체험] 토글이 "hang"을 넘긴다 */
  getBehavior?: () => MockBehavior;
};

export type SendResult = { accepted: boolean; done: Promise<void> };

/**
 * D1 대화 진행. 요청·5초 타이머·형식 오류 재요청·결과 저장·D2 이동을 맡는다.
 * 반환하는 Promise는 "응답이 오거나 실패(5초 초과 포함)할 때" 끝난다.
 * 공통 버튼(Active)은 이 Promise가 끝날 때까지 비활성이다.
 */
export function useChat({ getBehavior }: UseChatOptions = {}) {
  const router = useRouter();
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  const conditions = useRef<Conditions>({});
  const lastInput = useRef<RecommendationInput | null>(null);
  const inFlight = useRef<AbortController | null>(null);
  /** 지금 진행 중인 요청을 멈추는 함수 (D1L [취소]) */
  const stopCurrent = useRef<(() => void) | null>(null);

  const handleResponse = useCallback(
    (response: AiResponse) => {
      dispatch({ type: "RESPONSE", response });
      if (response.status === "recommended") {
        // D2 결과가 나온 요청만 1회로 센다 (P-07)
        recordRecommendation();
        saveResult({ conditions: { ...conditions.current }, response });
        router.push("/recommendations");
      }
    },
    [router],
  );

  const run = useCallback(
    (input: RecommendationInput): Promise<void> => {
      inFlight.current?.abort();
      const controller = new AbortController();
      inFlight.current = controller;
      const behavior = getBehavior?.() ?? "normal";
      const request = () => requestRecommendation(input, { behavior, signal: controller.signal });

      return new Promise<void>((settle) => {
        const timer = setTimeout(() => {
          dispatch({ type: "DELAYED" });
          settle();
        }, DELAY_MS);
        stopCurrent.current = () => {
          clearTimeout(timer);
          controller.abort();
          settle();
        };

        (async () => {
          try {
            let parsed = parseAiResponse(await request());
            // 형식 오류면 한 번만 다시 요청한다 (AI 명세 ⑤)
            if (!parsed.ok) parsed = parseAiResponse(await request());
            clearTimeout(timer);
            if (controller.signal.aborted) return;
            if (!parsed.ok) dispatch({ type: "FAILED" });
            // 5초가 지난 뒤 늦게 온 정상 응답도 그대로 반영한다 (design: 요청은 계속 기다림)
            else handleResponse(parsed.response);
          } catch (error) {
            clearTimeout(timer);
            if (!(error instanceof RequestAbortedError)) dispatch({ type: "FAILED" });
          } finally {
            if (inFlight.current === controller) {
              inFlight.current = null;
              stopCurrent.current = null;
            }
            settle();
          }
        })();
      });
    },
    [getBehavior, handleResponse],
  );

  const submit = useCallback(
    (userText: string, next: Conditions): SendResult => {
      // 하루 10회를 넘으면 요청을 보내지 않는다. 입력 내용은 화면이 지우지 않는다 (P-07)
      if (!canRecommend()) {
        dispatch({ type: "LIMIT" });
        return { accepted: false, done: Promise.resolve() };
      }
      conditions.current = mergeConditions(conditions.current, next);
      const input: RecommendationInput = { user_message: userText, ...conditions.current };
      lastInput.current = input;
      dispatch({ type: "SEND", text: userText });
      return { accepted: true, done: run(input) };
    },
    [run],
  );

  /** 입력칸으로 보내기 (D1 전송, D1-1 직접 입력) */
  const send = useCallback(
    (text: string): SendResult => {
      const trimmed = text.trim();
      if (!trimmed) return { accepted: false, done: Promise.resolve() };
      const asking = state.phase === "needMoreInfo" ? state.question?.field : undefined;
      return submit(trimmed, extractConditions(trimmed, asking));
    },
    [state.phase, state.question, submit],
  );

  /** D1-1 선택 버튼 (직무·학력·아직 모르겠어요) */
  const choose = useCallback(
    (option: string): SendResult => {
      const field = state.question?.field;
      if (!field) return { accepted: false, done: Promise.resolve() };
      // TODO(확인 필요): [아직 모르겠어요]의 추천 기준 미정 (P-03 예외). 지금은 그대로 희망 직무로 넘기고, Mock은 전공만 보고 고른다
      return submit(option, { [field]: option } as Conditions);
    },
    [state.question, submit],
  );

  /** D1-2 [다시 시도]: 같은 내용으로 다시 요청 (P-12) */
  // TODO(확인 필요): 다시 시도 횟수 제한과 계속 실패할 때의 화면 미정 (P-12 예외)
  const retry = useCallback((): Promise<void> => {
    if (!lastInput.current) return Promise.resolve();
    if (!canRecommend()) {
      dispatch({ type: "LIMIT" });
      return Promise.resolve();
    }
    dispatch({ type: "RETRY" });
    return run(lastInput.current);
  }, [run]);

  /** D1L [취소]: 요청을 멈추고 마지막으로 보낸 글을 돌려준다 (입력칸에 되돌리기용) */
  const cancel = useCallback((): string => {
    stopCurrent.current?.();
    stopCurrent.current = null;
    inFlight.current = null;
    dispatch({ type: "CANCEL" });
    return lastInput.current?.user_message ?? "";
  }, []);

  return { state, send, choose, retry, cancel };
}
