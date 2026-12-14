import type { CertId } from "@/mocks/types";

/**
 * [도움 안 됨] 신고 기록 (P-11, report-not-helpful design 1).
 * 화면은 reportFeedback만 부른다. 서버 저장(KAN-47)으로 바꿀 때 이 파일만 고친다.
 * 기록에는 자격증 ID·사유·시각만 담는다 (P-08). sessionStorage라 탭을 닫으면 지워진다.
 */
export const FEEDBACK_REASONS = ["직무가 저와 맞지 않아요", "정보가 틀렸어요", "공고가 오래됐어요"] as const;
export type FeedbackReason = (typeof FEEDBACK_REASONS)[number];

export type FeedbackRecord = { certId: CertId; reason: FeedbackReason; reportedAt: string };

export const FEEDBACK_STORAGE_KEY = "cert-recommender.feedback";

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

export function readFeedback(): FeedbackRecord[] {
  try {
    const raw = storage()?.getItem(FEEDBACK_STORAGE_KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? (list as FeedbackRecord[]) : [];
  } catch {
    return [];
  }
}

export async function reportFeedback(
  { certId, reason }: { certId: CertId; reason: FeedbackReason },
  now: Date = new Date(),
): Promise<FeedbackRecord> {
  const record: FeedbackRecord = { certId, reason, reportedAt: now.toISOString() };
  storage()?.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify([...readFeedback(), record]));
  if (process.env.NODE_ENV === "development") console.info("[신고 기록 Mock]", record);
  return record;
}
