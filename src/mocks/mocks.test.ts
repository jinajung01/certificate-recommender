import { describe, expect, it } from "vitest";
import * as aiMocks from "./aiResponses";
import { certs } from "./certs";
import { postings } from "./postings";
import { schedules } from "./schedules";
import { CERT_IDS } from "./types";

const ALLOWED_NAMES = ["정보처리기사", "빅데이터분석기사", "컴퓨터활용능력 1급", "정보관리기술사", "정보보안기사"];

describe("자격증 Mock (cert-catalog: 자격증 목록 범위)", () => {
  it("자격증은 프로토타입 예시 5개뿐이고 모두 국가기술자격이다", () => {
    expect(certs.map((c) => c.name).sort()).toEqual([...ALLOWED_NAMES].sort());
    expect(certs.map((c) => c.id).sort()).toEqual([...CERT_IDS].sort());
    expect(certs.every((c) => c.certType === "국가기술자격")).toBe(true);
  });

  it("요약 카드 항목과 기준일·출처가 모두 채워져 있다", () => {
    for (const c of certs) {
      for (const v of [c.grade, c.organizer, c.eligibility, c.examType, c.passRule, c.baseDate, c.source]) {
        expect(v.trim()).not.toBe("");
      }
      expect(c.jobs.length).toBeGreaterThan(0);
    }
  });
});

describe("공고·일정 Mock", () => {
  it("공고와 일정은 목록 안 자격증만 가리킨다", () => {
    const ids = new Set<string>(CERT_IDS);
    expect(postings.every((p) => ids.has(p.certId))).toBe(true);
    expect(schedules.every((s) => ids.has(s.certId))).toBe(true);
  });

  it("공고 개수로 D3 상태를 재현한다: 4개 / 1개(D3P) / 0개(D3N) / 출처 없는 공고", () => {
    const count = (id: string) => postings.filter((p) => p.certId === id && p.source).length;
    expect(count("info-processing-engineer")).toBe(4);
    expect(count("computer-specialist-level-1")).toBe(1);
    expect(count("info-management-pe")).toBe(0);
    expect(postings.some((p) => !p.source)).toBe(true);
  });

  it("일정 승인 여부로 D4 / D4P / D4N을 재현한다", () => {
    const approvedRatio = (id: string) => {
      const s = schedules.find((x) => x.certId === id)!;
      const fields = [s.applyUrl, s.writtenApply, s.practicalApply, s.writtenExamDate, s.writtenFee, s.writtenStudy, s.practicalStudy];
      return fields.filter((f) => f.approved).length / fields.length;
    };
    expect(approvedRatio("info-processing-engineer")).toBe(1);
    expect(approvedRatio("bigdata-analysis-engineer")).toBeGreaterThan(0);
    expect(approvedRatio("bigdata-analysis-engineer")).toBeLessThan(1);
    expect(approvedRatio("info-management-pe")).toBe(0);
  });

  it("모든 일정 값에 기준일과 출처가 있다 (P-05)", () => {
    for (const s of schedules) {
      for (const f of [s.applyUrl, s.writtenApply, s.practicalApply, s.writtenExamDate, s.writtenFee, s.writtenStudy, s.practicalStudy]) {
        expect(f.baseDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(f.source.trim()).not.toBe("");
      }
    }
  });
});

describe("AI 응답 Mock (cert-catalog: AI 응답 형식)", () => {
  it("응시 가능 3개 / 1개 / 0개 시나리오가 있다", () => {
    expect(aiMocks.recommendedThree.recommendations).toHaveLength(3);
    expect(aiMocks.recommendedOne.recommendations).toHaveLength(1);
    expect(aiMocks.recommendedNone.recommendations).toHaveLength(0);
    expect(aiMocks.recommendedNone.excluded.length).toBeGreaterThan(0);
  });

  it("추가 질문 선택지는 5개 이하이고, 학력 질문은 P-04 선택지 5개다", () => {
    expect(aiMocks.needTargetJob.next_question!.options.length).toBeLessThanOrEqual(5);
    expect(aiMocks.needEducation.next_question!.options).toEqual([
      "고등학교 졸업",
      "전문대 졸업(예정)",
      "대학교 졸업(예정)",
      "대학교 재학",
      "기타",
    ]);
  });

  it("시나리오 입력에는 전공·학력·경력·희망 직무만 있다 (P-08)", () => {
    const allowed = ["major", "education_level", "career", "target_job"];
    for (const s of aiMocks.scenarios) {
      expect(Object.keys(s.input).every((k) => allowed.includes(k))).toBe(true);
    }
    expect(aiMocks.scenarios.map((s) => s.screen)).toEqual(["D2", "D2P", "D2N"]);
  });
});
