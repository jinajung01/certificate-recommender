import { isKnownCertId } from "@/mocks/certs";
import type { AiResponse, AiStatus, CertReason, NextQuestion, Sourced } from "@/mocks/types";

/**
 * cert-catalog 규칙: 목록 밖 자격증은 빼고, 출처·기준일 없는 값은 "확인 중"으로 바꾼다.
 */

export const CHECKING_LABEL = "확인 중";

export type Displayable<T> =
  | { status: "shown"; value: T; baseDate: string; source: string }
  | { status: "checking" };

/** 승인 전이거나 출처·기준일이 비어 있으면 값을 숨기고 "확인 중" (P-05) */
export function toDisplayable<T>(field: Sourced<T> | undefined | null): Displayable<T> {
  if (!field || !field.approved || !field.source?.trim() || !field.baseDate?.trim()) {
    return { status: "checking" };
  }
  return { status: "shown", value: field.value, baseDate: field.baseDate, source: field.source };
}

const STATUSES: AiStatus[] = ["need_more_info", "recommended", "out_of_scope"];
const QUESTION_FIELDS: NextQuestion["field"][] = ["major", "target_job", "education_level"];

function isCertReason(item: unknown): item is CertReason {
  return (
    typeof item === "object" &&
    item !== null &&
    typeof (item as CertReason).cert_id === "string" &&
    typeof (item as CertReason).reason === "string"
  );
}

function isNextQuestion(value: unknown): value is NextQuestion {
  if (typeof value !== "object" || value === null) return false;
  const q = value as NextQuestion;
  return (
    QUESTION_FIELDS.includes(q.field) &&
    typeof q.text === "string" &&
    Array.isArray(q.options) &&
    q.options.length <= 5 &&
    q.options.every((o) => typeof o === "string")
  );
}

export type ParseResult =
  | { ok: true; response: AiResponse; removedCertIds: string[] }
  | { ok: false; reason: "malformed" };

/**
 * AI 응답(Mock 포함)을 Day 10 AI 명세 ③ 형식으로 읽는다.
 * 형식을 읽을 수 없으면 실패로 돌려주고 자격증을 지어내지 않는다.
 * 목록 밖 cert_id는 그 항목만 뺀다 (AI 명세 ⑤).
 */
export function parseAiResponse(raw: unknown): ParseResult {
  if (typeof raw !== "object" || raw === null) return { ok: false, reason: "malformed" };
  const r = raw as Record<string, unknown>;

  if (!STATUSES.includes(r.status as AiStatus)) return { ok: false, reason: "malformed" };
  if (!Array.isArray(r.recommendations) || !r.recommendations.every(isCertReason)) {
    return { ok: false, reason: "malformed" };
  }
  if (!Array.isArray(r.excluded) || !r.excluded.every(isCertReason)) {
    return { ok: false, reason: "malformed" };
  }
  const status = r.status as AiStatus;
  if (status === "need_more_info" && !isNextQuestion(r.next_question)) {
    return { ok: false, reason: "malformed" };
  }

  const removedCertIds: string[] = [];
  const keepKnown = (items: CertReason[]) =>
    items.filter((item) => {
      if (isKnownCertId(item.cert_id)) return true;
      removedCertIds.push(item.cert_id);
      return false;
    });

  const response: AiResponse = {
    status,
    recommendations: keepKnown(r.recommendations as CertReason[]),
    excluded: keepKnown(r.excluded as CertReason[]),
  };
  if (status === "need_more_info") response.next_question = r.next_question as NextQuestion;

  return { ok: true, response, removedCertIds };
}
