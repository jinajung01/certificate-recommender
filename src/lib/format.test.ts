import { describe, expect, it } from "vitest";
import { formatDate, formatWon } from "./format";

describe("표기 통일 (Day 10 D4)", () => {
  it("금액은 천 단위 쉼표와 원", () => {
    expect(formatWon(25000)).toBe("25,000원");
    expect(formatWon(19400)).toBe("19,400원");
    expect(formatWon(500)).toBe("500원");
  });

  it("날짜는 YYYY.MM.DD", () => {
    expect(formatDate("2027-04-19")).toBe("2027.04.19");
    expect(formatDate("2027-01-05T00:00:00Z")).toBe("2027.01.05");
    expect(formatDate("미정")).toBe("미정");
  });
});
