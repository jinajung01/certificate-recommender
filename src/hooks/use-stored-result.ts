import { useMemo, useSyncExternalStore } from "react";
import { parseAiResponse } from "@/lib/catalog";
import { readResultRaw, subscribeResult, type StoredResult } from "@/lib/session-store";

/** 이 탭에 저장된 추천 결과. 내 추천(D2)과 상세(D3)가 함께 쓴다 */
export function useStoredResult(): StoredResult | null | undefined {
  // 서버 렌더에서는 undefined(아직 모름), 브라우저에서는 저장된 값 또는 null(없음)
  const raw = useSyncExternalStore(subscribeResult, readResultRaw, () => undefined);
  return useMemo(() => {
    if (raw === undefined) return undefined;
    if (raw === null) return null;
    try {
      const stored = JSON.parse(raw) as StoredResult;
      const parsed = parseAiResponse(stored.response);
      if (!parsed.ok || parsed.response.status !== "recommended") return null;
      return { conditions: stored.conditions ?? {}, response: parsed.response, moreShown: stored.moreShown ?? 0 };
    } catch {
      return null;
    }
  }, [raw]);
}
