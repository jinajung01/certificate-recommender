import { describe, expect, it } from "vitest";
import * as aiMocks from "./aiResponses";
import { certs } from "./certs";
import { POSTINGS_CHECKED_ON, postings } from "./postings";
import { scheduleFields, schedules } from "./schedules";
import { CERT_IDS } from "./types";

const LAUNCH_NAMES = [
  "SQLD",
  "ADsP",
  "경영정보시각화능력",
  "사회조사분석사 2급",
  "빅데이터분석기사",
  "정보처리기사",
  "컴퓨터활용능력 1급",
  "서비스·경험디자인기사",
  "리눅스마스터 2급",
  // 2026-12-28 추가
  "웹디자인개발기능사",
  "컴퓨터그래픽기능사",
  "프로그래밍기능사",
  "정보처리산업기사",
  "시각디자인기사",
  "시각디자인산업기사",
  "컬러리스트기사",
  "멀티미디어콘텐츠제작전문가",
  "게임기획전문가",
  "이러닝운영관리사",
  "컴퓨터활용능력 2급",
  "전자상거래관리사 2급",
  // 2026-12-30 추가 (건축 전공)
  "건축기사",
  "건축산업기사",
  "실내건축기사",
  "실내건축산업기사",
  "실내건축기능사",
  "전산응용건축제도기능사",
  // 2026-12-31 추가 (이공계 전공, 인사·취업 지원)
  "품질경영기사",
  "인간공학기사",
  "임베디드기사",
  "직업상담사 2급",
];
/** 간단 정보와 공식 사이트만 있는 국가공인 민간자격 (2026-12-27) */
const SIMPLE_NAMES = ["GTQ(포토샵)", "GTQi(일러스트)", "네트워크관리사 2급", "SQLP", "ADP", "AICE Associate", "ITQ(정보기술자격)", "KBS한국어능력시험", "TESAT(테샛)"];
const ALLOWED_NAMES = [...LAUNCH_NAMES, ...SIMPLE_NAMES, "정보관리기술사", "정보보안기사"];

describe("자격증 Mock (cert-catalog: 자격증 목록 범위)", () => {
  it("자격증은 정해진 42개뿐이고, 국가기술자격이 아니면 모두 국가공인 민간자격이다", () => {
    expect(certs.map((c) => c.name).sort()).toEqual([...ALLOWED_NAMES].sort());
    expect(certs.map((c) => c.id).sort()).toEqual([...CERT_IDS].sort());
    const others = certs.filter((c) => c.certType !== "국가기술자격");
    expect(others.map((c) => c.name).sort()).toEqual(["ADsP", "SQLD", "리눅스마스터 2급", ...SIMPLE_NAMES].sort());
    expect(others.every((c) => c.certType === "국가공인 민간자격")).toBe(true);
  });

  it("간단 정보만 있는 자격증은 일정이 없는 대신 공식 사이트가 있다", () => {
    for (const c of certs) {
      if (SIMPLE_NAMES.includes(c.name)) expect(c.officialUrl).toMatch(/^https:\/\//);
      expect(Boolean(c.officialUrl) && schedules.some((s) => s.certId === c.id)).toBe(false);
    }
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

  it("공고는 개별 공고 원문으로 이어지고, 출처·마감·자격증 활용 내용이 모두 있다 (P-06)", () => {
    for (const p of postings) {
      expect(p.url).toMatch(/^https:\/\/job\.alio\.go\.kr\/recruitview\.do\?idx=\d+$/);
      expect(p.source).not.toBe("");
      expect(p.benefit).toBeTruthy();
      expect(p.deadline > POSTINGS_CHECKED_ON).toBe(true);
    }
    expect(new Set(postings.map((p) => p.id)).size).toBe(postings.length);
  });

  it("공고 개수로 D3 상태를 재현한다: 2개 이상(D3) / 1개(D3P) / 0개(D3N)", () => {
    const count = (id: string) => postings.filter((p) => p.certId === id).length;
    expect(count("info-processing-engineer")).toBeGreaterThanOrEqual(2);
    expect(count("adsp")).toBe(1);
    expect(count("info-management-pe")).toBe(0);
  });

  it("일정 승인 여부로 D4 / D4P / D4N을 재현한다", () => {
    const approvedRatio = (id: string) => {
      const s = schedules.find((x) => x.certId === id)!;
      const fields = scheduleFields(s);
      return fields.filter((f) => f?.approved).length / fields.length;
    };
    expect(approvedRatio("info-processing-engineer")).toBe(1);
    expect(approvedRatio("sqld")).toBeGreaterThan(0);
    expect(approvedRatio("sqld")).toBeLessThan(1);
    expect(approvedRatio("info-management-pe")).toBe(0);
  });

  it("상세 정보가 있는 27개는 모두 일정 데이터가 있고, 원문과 대조하지 못한 값은 승인 전이다 (P-05)", () => {
    for (const name of LAUNCH_NAMES) {
      const cert = certs.find((c) => c.name === name)!;
      expect(schedules.some((s) => s.certId === cert.id)).toBe(true);
    }
    for (const s of schedules) {
      for (const f of scheduleFields(s)) {
        if (f && /대조 전|검수 전/.test(f.source)) expect(f.approved).toBe(false);
      }
    }
  });

  it("모든 일정 값에 기준일과 출처가 있다 (P-05)", () => {
    for (const s of schedules) {
      for (const f of scheduleFields(s)) {
        if (!f) continue; // 값이 없는 칸은 화면에서 "확인 중"
        expect(f.baseDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(f.source.trim()).not.toBe("");
      }
    }
  });
});

describe("AI 응답 Mock (cert-catalog: AI 응답 형식)", () => {
  it("응시 가능 3개 / 2개 / 0개 시나리오가 있다", () => {
    expect(aiMocks.recommendedThree.recommendations).toHaveLength(3);
    expect(aiMocks.recommendedOne.recommendations).toHaveLength(2);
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
