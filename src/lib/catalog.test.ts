import { describe, expect, it } from "vitest";
import { malformedResponse, needTargetJob, recommendedThree, withUnknownCert } from "@/mocks/aiResponses";
import { CHECKING_LABEL, parseAiResponse, toDisplayable } from "./catalog";

describe("parseAiResponse (cert-catalog)", () => {
  it("정상 응답은 그대로 읽는다", () => {
    const result = parseAiResponse(recommendedThree);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.response.recommendations).toHaveLength(3);
  });

  it("목록 밖 cert_id가 섞이면 그 항목만 빼고 나머지를 남긴다 (AI 명세 ⑤)", () => {
    const result = parseAiResponse(withUnknownCert);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.response.recommendations.map((r) => r.cert_id)).toEqual(["info-processing-engineer"]);
    expect(result.response.excluded).toEqual([]);
    expect(result.removedCertIds.sort()).toEqual(["toeic", "unknown-cert"]);
  });

  it("형식이 깨진 응답은 실패로 돌려주고 자격증을 지어내지 않는다", () => {
    expect(parseAiResponse(malformedResponse)).toEqual({ ok: false, reason: "malformed" });
    expect(parseAiResponse("정보처리기사 추천")).toEqual({ ok: false, reason: "malformed" });
    expect(parseAiResponse(null)).toEqual({ ok: false, reason: "malformed" });
  });

  it("need_more_info는 next_question이 있어야 한다", () => {
    expect(parseAiResponse(needTargetJob).ok).toBe(true);
    expect(parseAiResponse({ ...needTargetJob, next_question: undefined }).ok).toBe(false);
  });
});

describe("toDisplayable (cert-catalog: 예시 데이터와 기준일 표시, P-05)", () => {
  const base = { value: 19400, baseDate: "2026-12-10", source: "Q-Net (예시)", approved: true };

  it("승인되고 기준일·출처가 있으면 값과 함께 기준일·출처를 준다", () => {
    expect(toDisplayable(base)).toEqual({ status: "shown", value: 19400, baseDate: "2026-12-10", source: "Q-Net (예시)" });
  });

  it.each([
    ["승인 전", { ...base, approved: false }],
    ["출처 없음", { ...base, source: "" }],
    ["기준일 없음", { ...base, baseDate: " " }],
    ["값 자체가 없음", undefined],
  ])("%s이면 값을 숨기고 '확인 중'으로 바꾼다", (_label, field) => {
    expect(toDisplayable(field)).toEqual({ status: "checking" });
  });

  it("'확인 중' 문구", () => {
    expect(CHECKING_LABEL).toBe("확인 중");
  });
});
