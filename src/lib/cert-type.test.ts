import { describe, expect, it } from "vitest";
import { certs } from "@/mocks/certs";
import { certTypeLabel, hasCertifiedGrades } from "./cert-type";

describe("자격증 종류 딱지 (cert-type-badge)", () => {
  it("38개 모두 종류가 있고, 국가기술자격 26개와 국가공인 민간자격 12개다", () => {
    const labels = certs.map((c) => certTypeLabel(c));
    expect(labels).not.toContain(null);
    expect(labels.filter((l) => l === "국가기술자격")).toHaveLength(26);
    expect(labels.filter((l) => l?.startsWith("국가공인 민간자격"))).toHaveLength(12);
  });

  it("이름에 급수가 없는 시험은 공인된 급수를 함께 적는다", () => {
    expect(certs.filter(hasCertifiedGrades).map((c) => certTypeLabel(c))).toEqual([
      "국가공인 민간자격 (1급·2급)",
      "국가공인 민간자격 (1급·2급)",
      "국가공인 민간자격 (A·B·C등급)",
      "국가공인 민간자격 (1급~4+급)",
      "국가공인 민간자격 (S·1·2·3급)",
    ]);
  });

  it("모르는 종류에는 딱지를 붙이지 않는다", () => {
    expect(certTypeLabel({ ...certs[0], certType: "등록민간자격" })).toBeNull();
  });
});
