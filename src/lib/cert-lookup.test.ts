import { describe, expect, it } from "vitest";
import { certAliases } from "@/mocks/cert-aliases";
import { isKnownCertId } from "@/mocks/certs";
import { lookupCert } from "./cert-lookup";

describe("lookupCert (cert-direct-ask: 자격증 이름으로 D3 이동)", () => {
  it("정식 명칭을 찾는다", () => {
    expect(lookupCert("정보처리기사 준비하려고요")).toEqual({ kind: "found", certId: "info-processing-engineer" });
  });

  it("줄임말을 찾는다", () => {
    expect(lookupCert("정처기")).toEqual({ kind: "found", certId: "info-processing-engineer" });
    expect(lookupCert("빅분기 따고 싶어요")).toEqual({ kind: "found", certId: "bigdata-analysis-engineer" });
  });

  it("띄어쓰기·대소문자 차이를 무시한다", () => {
    expect(lookupCert("컴퓨터 활용능력1급")).toEqual({ kind: "found", certId: "computer-specialist-level-1" });
    expect(lookupCert("  컴활1급 ")).toEqual({ kind: "found", certId: "computer-specialist-level-1" });
  });

  it("응시 자격과 무관하게 제외될 수 있는 자격증도 찾는다", () => {
    expect(lookupCert("정보관리기술사")).toEqual({ kind: "found", certId: "info-management-pe" });
  });

  it("자격증이 두 개면 multiple", () => {
    expect(lookupCert("정보처리기사랑 빅데이터분석기사 중에 고민돼요")).toEqual({ kind: "multiple" });
  });

  it("같은 자격증을 두 번 적으면 하나로 본다", () => {
    expect(lookupCert("정처기, 정보처리기사")).toEqual({ kind: "found", certId: "info-processing-engineer" });
  });

  it("소프트 런칭에 추가한 자격증을 찾는다 (SQLD·ADsP 포함)", () => {
    expect(lookupCert("sqld 준비하려고요")).toEqual({ kind: "found", certId: "sqld" });
    expect(lookupCert("ADSP")).toEqual({ kind: "found", certId: "adsp" });
    expect(lookupCert("경영정보시각화 능력")).toEqual({ kind: "found", certId: "business-info-visualization" });
    expect(lookupCert("사회조사분석사2급")).toEqual({ kind: "found", certId: "social-survey-analyst-level-2" });
  });

  it("국가공인 민간자격을 서로 헷갈리지 않고 찾는다", () => {
    expect(lookupCert("GTQ 따려고요")).toEqual({ kind: "found", certId: "gtq" });
    expect(lookupCert("gtqi")).toEqual({ kind: "found", certId: "gtqi" });
    expect(lookupCert("sqlp")).toEqual({ kind: "found", certId: "sqlp" });
    expect(lookupCert("데이터분석 전문가")).toEqual({ kind: "found", certId: "adp" });
    expect(lookupCert("데이터분석 준전문가")).toEqual({ kind: "found", certId: "adsp" });
    expect(lookupCert("DAsP")).toEqual({ kind: "out_of_scope" });
  });

  it("이름이 비슷한 새 자격증을 헷갈리지 않고 찾는다 (2026-12-28)", () => {
    expect(lookupCert("정처산기")).toEqual({ kind: "found", certId: "info-processing-industrial-engineer" });
    expect(lookupCert("정보처리산업기사")).toEqual({ kind: "found", certId: "info-processing-industrial-engineer" });
    expect(lookupCert("시각디자인산업기사")).toEqual({ kind: "found", certId: "visual-design-industrial-engineer" });
    expect(lookupCert("컴활 2급")).toEqual({ kind: "found", certId: "computer-specialist-level-2" });
    expect(lookupCert("컬러리스트산업기사")).toEqual({ kind: "not_found" });
  });

  it("범위 밖 이름은 out_of_scope", () => {
    expect(lookupCert("토익 점수 올리고 싶어요")).toEqual({ kind: "out_of_scope" });
  });

  it("자격증과 범위 밖 이름이 섞이면 자격증을 우선한다", () => {
    expect(lookupCert("토익이랑 정보처리기사")).toEqual({ kind: "found", certId: "info-processing-engineer" });
  });

  it("아무것도 못 찾으면 not_found", () => {
    expect(lookupCert("아무거나 추천해 주세요")).toEqual({ kind: "not_found" });
  });

  it("빈 입력·공백은 empty", () => {
    expect(lookupCert("")).toEqual({ kind: "empty" });
    expect(lookupCert("   ")).toEqual({ kind: "empty" });
  });

  it("사전의 모든 certId가 Mock 자격증 목록 안에 있다 (AI 명세 ②)", () => {
    for (const { certId } of certAliases) expect(isKnownCertId(certId)).toBe(true);
  });
});
