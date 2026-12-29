import { describe, expect, it } from "vitest";
import { dDay, daysUntil } from "./d-day";

const at = (iso: string) => new Date(iso);

describe("남은 날 (한국 날짜 기준)", () => {
  it("한국 자정에 하루가 줄어든다", () => {
    expect(daysUntil("2027-01-01", at("2026-12-31T00:30:00+09:00"))).toBe(1);
    expect(daysUntil("2027-01-01", at("2026-12-31T23:59:59+09:00"))).toBe(1);
    expect(daysUntil("2027-01-01", at("2027-01-01T00:00:00+09:00"))).toBe(0);
    expect(daysUntil("2027-04-10", at("2026-12-29T15:00:00+09:00"))).toBe(102);
  });

  it("시작 전, 기간 중, 당일, 지난 뒤", () => {
    const apply = { start: "2027-01-05", end: "2027-01-08" };
    expect(dDay(apply, at("2027-01-04T12:00:00+09:00"), "접수 중")).toBe("D-1");
    expect(dDay(apply, at("2027-01-08T23:00:00+09:00"), "접수 중")).toBe("접수 중");
    expect(dDay(apply, at("2027-01-09T00:00:00+09:00"), "접수 중")).toBe("끝났어요");
    expect(dDay("2027-01-05", at("2027-01-05T09:00:00+09:00"), "시험 기간")).toBe("D-Day");
  });
});
