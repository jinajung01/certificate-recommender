import { beforeEach, describe, expect, it } from "vitest";
import { DAILY_LIMIT, DAILY_LIMIT_ENABLED, USAGE_STORAGE_KEY, canRecommend, getUsageCount, kstDate, recordRecommendation } from "./usage-limit";

describe("하루 10회 제한 (P-07)", () => {
  beforeEach(() => localStorage.clear());

  it("한국 날짜는 기기 시간대와 상관없이 UTC+9로 계산한다", () => {
    expect(kstDate(new Date("2026-12-14T14:59:59Z"))).toBe("2026-12-14"); // 23:59:59 KST
    expect(kstDate(new Date("2026-12-14T15:00:00Z"))).toBe("2026-12-15"); // 00:00 KST
  });

  it("10회까지 허용하고 11회째부터 막는다", () => {
    const now = new Date("2026-12-14T03:00:00Z");
    for (let i = 0; i < DAILY_LIMIT - 1; i += 1) recordRecommendation(now);
    expect(canRecommend(now, true)).toBe(true); // 9회 사용, 10회째 가능
    recordRecommendation(now);
    expect(getUsageCount(now)).toBe(10);
    expect(canRecommend(now, true)).toBe(false);
  });

  it("제한이 꺼져 있으면 10회를 넘겨도 막지 않고 횟수만 센다 (2026-12-30)", () => {
    const now = new Date("2026-12-30T03:00:00Z");
    for (let i = 0; i < DAILY_LIMIT + 5; i += 1) recordRecommendation(now);
    expect(getUsageCount(now)).toBe(15);
    expect(DAILY_LIMIT_ENABLED).toBe(false);
    expect(canRecommend(now)).toBe(true);
  });

  it("한국 시간 00:00이 지나면 0으로 돌아간다", () => {
    const before = new Date("2026-12-14T14:59:00Z");
    for (let i = 0; i < DAILY_LIMIT; i += 1) recordRecommendation(before);
    expect(canRecommend(before, true)).toBe(false);
    const after = new Date("2026-12-14T15:00:00Z");
    expect(getUsageCount(after)).toBe(0);
    expect(canRecommend(after, true)).toBe(true);
  });

  it("저장 값은 날짜와 횟수뿐이다 (P-08)", () => {
    recordRecommendation(new Date("2026-12-14T03:00:00Z"));
    expect(Object.keys(localStorage)).toEqual([USAGE_STORAGE_KEY]);
    expect(JSON.parse(localStorage.getItem(USAGE_STORAGE_KEY)!)).toEqual({ date: "2026-12-14", count: 1 });
  });

  it("깨진 저장 값은 0회로 본다", () => {
    localStorage.setItem(USAGE_STORAGE_KEY, "{not json");
    expect(getUsageCount()).toBe(0);
  });
});
