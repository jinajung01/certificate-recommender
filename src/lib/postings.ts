import { jobFamily } from "@/mocks/recommend-rules";
import type { Posting } from "@/mocks/types";

/**
 * 우대 공고 표시 규칙 (P-06, cert-detail-postings design 1).
 * 출처가 있는 공고만 센다. 0개 → D3N, 기준 개수 미만 → D3P, 그 외 → D3. 최대 개수까지만 보여 준다.
 * 마감이 지난 공고는 숨긴다 (P-06 예외는 미정이었고, 2026-12-28 실제 공고를 넣으면서 정함).
 */
// TODO(확인 필요): 3개 vs 2개 (PRD US-02는 3개, Day 10 D3·P-06 프로토타입은 2개)
export const MAX_POSTINGS = 3;
// TODO(확인 필요): "공고가 적다"의 기준 개수 미정. 임시로 2개 미만(1개)이면 D3P. 화면 모양은 D3와 같다 (postings-wording)
export const MIN_POSTINGS = 2;

export type PostingState = "D3" | "D3P" | "D3N";

/** 마감 시각이 지났는지. 시각이 없으면 그날(한국 시간) 끝까지 접수로 본다 */
export function isClosed(p: Pick<Posting, "deadline" | "deadlineTime">, now: Date): boolean {
  return now.getTime() > Date.parse(`${p.deadline}T${p.deadlineTime ?? "23:59"}:00+09:00`);
}

/**
 * 추천받은 희망 직무와 이어지는 공고만 남긴다 (more-recommendations, 2026-12-31 사용자 결정).
 * 추천을 받지 않았거나 직무를 정하지 않았거나 분류하지 못한 직무면 무엇이 맞는지 알 수 없어 모두 보여 준다
 */
export function postingsForJob(all: Posting[], targetJob: string | undefined): Posting[] {
  if (!targetJob) return all;
  const family = jobFamily(targetJob);
  if (family === "undecided" || family === "other") return all;
  return all.filter((p) => !p.families || p.families.includes(family));
}

/** now가 없으면(서버에서 미리 그릴 때) 마감을 따지지 않는다. 브라우저에서 열린 뒤 다시 계산한다 */
export function selectPostings(all: Posting[], now?: Date): { visible: Posting[]; state: PostingState } {
  const sourced = all.filter(
    (p) => p.source.trim() !== "" && p.url.trim() !== "" && !(now && isClosed(p, now)),
  );
  const visible = sourced.slice(0, MAX_POSTINGS);
  const state: PostingState = visible.length === 0 ? "D3N" : visible.length < MIN_POSTINGS ? "D3P" : "D3";
  return { visible, state };
}
