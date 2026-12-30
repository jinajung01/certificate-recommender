import { describe, expect, it } from "vitest";
import { demoScenarios } from "@/mocks/demo";
import { eligibilityRules } from "@/mocks/eligibility-rules";
import { isKnownCertId } from "@/mocks/certs";
import { findAvailableWhen } from "./eligibility-timing";

describe("findAvailableWhen (excluded-eligibility-timing)", () => {
  it("학력별 승인된 규칙의 시점을 그대로 돌려준다", () => {
    expect(findAvailableWhen("info-processing-engineer", { education_level: "대학교 재학" })).toEqual({
      kind: "known",
      text: "4년제 대학 마지막 학년부터",
    });
    expect(findAvailableWhen("info-processing-engineer", { education_level: "고등학교 졸업" })).toEqual({
      kind: "known",
      text: "같은 분야 실무 경력 4년 이상이 되면",
    });
  });

  it("학력 무관(any) 규칙을 쓴다", () => {
    expect(findAvailableWhen("info-management-pe", { education_level: "대학교 졸업(예정)" })).toEqual({
      kind: "known",
      text: "기사 취득 후 같은 분야 실무 경력 4년 이상이 되면",
    });
    expect(findAvailableWhen("info-management-pe", {})).toEqual({
      kind: "known",
      text: "기사 취득 후 같은 분야 실무 경력 4년 이상이 되면",
    });
  });

  it("승인 전 규칙은 확인 중", () => {
    const rule = eligibilityRules.find((r) => r.certId === "info-security-engineer" && r.educationLevel === "고등학교 졸업")!;
    const find = () => findAvailableWhen("info-security-engineer", { education_level: "고등학교 졸업" });
    expect(find()).toEqual({ kind: "known", text: "실무 경력 4년 이상이 되면" });
    rule.approved = false;
    try {
      expect(find()).toEqual({ kind: "checking" });
    } finally {
      rule.approved = true;
    }
  });

  it("규칙이 없는 조합은 확인 중", () => {
    expect(findAvailableWhen("info-processing-engineer", { education_level: "기타" })).toEqual({ kind: "checking" });
    expect(findAvailableWhen("computer-specialist-level-1", { education_level: "대학교 재학" })).toEqual({ kind: "checking" });
  });

  it("학력을 입력하지 않았으면(학력별 규칙만 있을 때) 확인 중", () => {
    expect(findAvailableWhen("info-processing-engineer", {})).toEqual({ kind: "checking" });
  });

  it("규칙의 certId는 모두 Mock 자격증 목록 안에 있다 (AI 명세 ②)", () => {
    for (const rule of eligibilityRules) expect(isKnownCertId(rule.certId)).toBe(true);
  });

  it("틀린 시점 0건 (KAN-43): 시연 시나리오의 모든 제외 자격증이 규칙 문구 또는 확인 중으로만 나온다", () => {
    for (const s of demoScenarios) {
      for (const ex of s.response.excluded) {
        const when = findAvailableWhen(ex.cert_id, { education_level: s.input.education_level });
        if (when.kind === "known") {
          const rule = eligibilityRules.find(
            (r) =>
              r.certId === ex.cert_id &&
              (r.educationLevel === s.input.education_level || r.educationLevel === "any") &&
              r.approved,
          );
          expect(rule?.availableWhen).toBe(when.text);
        }
        // 제외 이유에는 시점 표현을 쓰지 않는다 (시점은 규칙에서만)
        expect(ex.reason).not.toMatch(/부터 응시할 수 있어요/);
      }
    }
  });
});
