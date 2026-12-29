import { describe, expect, it } from "vitest";
import { getCert } from "@/mocks/certs";
import { getSchedule } from "@/mocks/schedules";
import type { CertId } from "@/mocks/types";
import { ALWAYS_OPEN, ALWAYS_OPEN_FIXED_DAY, nextExam } from "./next-exam";

const at = (id: CertId, iso = "2026-12-29T12:00:00+09:00") => nextExam(getCert(id)!, getSchedule(id), new Date(iso));

describe("nextExam", () => {
  it("정기시험은 접수할 수 있는 회차의 시험일과 접수 기간, 기준일·출처", () => {
    expect(at("bigdata-analysis-engineer")).toMatchObject({
      kind: "date",
      label: "필기 시험",
      exam: "2027.04.10",
      apply: "2027.03.08~2027.03.12",
      baseDate: "2026-12-28",
    });
    expect(at("info-processing-engineer")).toMatchObject({ exam: "2027.02.12~2027.03.02" });
    expect(at("linux-master-level-2")).toMatchObject({ label: "1차 시험" });
  });

  it("간단 정보만 있는 자격증은 요약 카드의 회차를 쓴다", () => {
    expect(at("gtq")).toMatchObject({ kind: "date", label: "시험", exam: "2027.02.27" });
  });

  it("승인 전이거나 일정이 없으면 확인 중", () => {
    for (const id of ["sqld", "adsp", "sqlp", "aice-associate"] as const) expect(at(id)).toEqual({ kind: "checking" });
  });

  it("상시 접수", () => {
    expect(at("computer-specialist-level-1")).toMatchObject({ kind: "always", text: ALWAYS_OPEN });
    expect(at("business-info-visualization")).toMatchObject({ kind: "always", text: ALWAYS_OPEN_FIXED_DAY });
  });

  it("접수 마지막 날까지는 보이고, 다음 날부터는 끝난 회차", () => {
    expect(at("linux-master-level-2", "2027-01-08T23:00:00+09:00").kind).toBe("date");
    expect(at("linux-master-level-2", "2027-01-09T00:00:00+09:00")).toEqual({ kind: "closed" });
  });
});
