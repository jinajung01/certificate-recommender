import { describe, expect, it } from "vitest";
import { getPostings } from "@/mocks/postings";
import { MAX_POSTINGS, selectPostings } from "./postings";

describe("우대 공고 표시 규칙 (P-06)", () => {
  it("4개 있는 Mock에서 최대 3개만 보인다", () => {
    expect(getPostings("info-processing-engineer")).toHaveLength(4);
    const { visible, state } = selectPostings(getPostings("info-processing-engineer"));
    expect(visible).toHaveLength(MAX_POSTINGS);
    expect(state).toBe("D3");
  });

  it("2개면 D3, 1개면 D3P(근거 부족), 0개면 D3N", () => {
    expect(selectPostings(getPostings("bigdata-analysis-engineer")).state).toBe("D3");
    expect(selectPostings(getPostings("computer-specialist-level-1")).state).toBe("D3P");
    expect(selectPostings(getPostings("info-management-pe"))).toEqual({ visible: [], state: "D3N" });
  });

  it("출처 없는 공고는 숨기고 세지 않는다", () => {
    const all = getPostings("info-security-engineer");
    expect(all).toHaveLength(2);
    const { visible, state } = selectPostings(all);
    expect(visible.map((p) => p.id)).toEqual(["p-is-1"]);
    expect(state).toBe("D3P");
  });
});
