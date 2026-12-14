import type { Posting } from "@/mocks/types";

/**
 * 우대 공고 표시 규칙 (P-06, cert-detail-postings design 1).
 * 출처가 있는 공고만 센다. 0개 → D3N, 기준 개수 미만 → D3P, 그 외 → D3. 최대 개수까지만 보여 준다.
 */
// TODO(확인 필요): 3개 vs 2개 (PRD US-02는 3개, Day 10 D3·P-06 프로토타입은 2개)
export const MAX_POSTINGS = 3;
// TODO(확인 필요): "공고가 적다"의 기준 개수 미정. 임시로 2개 미만(1개)이면 근거 부족
export const MIN_POSTINGS = 2;

export type PostingState = "D3" | "D3P" | "D3N";

export function selectPostings(all: Posting[]): { visible: Posting[]; state: PostingState } {
  const sourced = all.filter((p) => p.source.trim() !== "" && p.url.trim() !== "");
  const visible = sourced.slice(0, MAX_POSTINGS);
  const state: PostingState = visible.length === 0 ? "D3N" : visible.length < MIN_POSTINGS ? "D3P" : "D3";
  return { visible, state };
}
