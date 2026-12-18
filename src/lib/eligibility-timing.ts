import { eligibilityRules } from "@/mocks/eligibility-rules";
import type { Conditions } from "./extract";

/**
 * 제외된 자격증의 응시 가능 시점 찾기 (excluded-eligibility-timing design 2).
 * 같은 자격증·학력 규칙 → 없으면 학력 무관("any") 규칙. 승인 전·없음·학력 미입력은 "확인 중".
 * 시점을 추측해 만들지 않는다 (NFR-02, KAN-43 "틀린 시점 0건").
 */
export type AvailableWhen = { kind: "known"; text: string } | { kind: "checking" };

export function findAvailableWhen(certId: string, conditions: Conditions): AvailableWhen {
  const rules = eligibilityRules.filter((r) => r.certId === certId);
  const byEducation = conditions.education_level
    ? rules.find((r) => r.educationLevel === conditions.education_level)
    : undefined;
  const rule = byEducation ?? rules.find((r) => r.educationLevel === "any");
  if (!rule) return { kind: "checking" };
  if (!rule.approved) return { kind: "checking" };
  return { kind: "known", text: rule.availableWhen };
}
