import type { AiResponse } from "@/mocks/types";
import type { Conditions } from "./extract";

/**
 * 추천 결과를 화면 사이에서 나눠 쓰는 공용 상태 (app-foundation design 2).
 * sessionStorage에 두어 새로고침에는 남고, 탭을 닫으면 지워진다 (P-08 데이터 최소화).
 * 담는 값: 조건(전공·학력·경력·희망 직무)과 AI 응답, 더 펼친 추천 개수뿐.
 */
export const RESULT_STORAGE_KEY = "cert-recommender.result";
const CHANGE_EVENT = "cert-recommender:result-change";

export type StoredResult = {
  conditions: Conditions;
  response: AiResponse;
  /** [다른 추천 더 보기]로 더 펼친 개수. 상세에서 돌아와도 펼친 채로 보인다 (more-recommendations) */
  moreShown?: number;
};

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

export function saveResult(result: StoredResult) {
  storage()?.setItem(RESULT_STORAGE_KEY, JSON.stringify(result));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function clearResult() {
  storage()?.removeItem(RESULT_STORAGE_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** useSyncExternalStore용: 저장된 원본 문자열(같은 값이면 같은 문자열) */
export function readResultRaw(): string | null {
  return storage()?.getItem(RESULT_STORAGE_KEY) ?? null;
}

export function subscribeResult(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
