import { describe, expect, it } from "vitest";
import type { Posting } from "@/mocks/types";
import { isClosed, MAX_POSTINGS, selectPostings } from "./postings";

const make = (n: number, over: Partial<Posting> = {}): Posting[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `p-${i}`,
    certId: "info-processing-engineer",
    job: "직무",
    company: "회사",
    career: "신입",
    deadline: "2027-01-06",
    url: "https://example.com/",
    source: "출처",
    ...over,
  }));

describe("우대 공고 표시 규칙 (P-06)", () => {
  it("4개 있으면 최대 3개만 보인다", () => {
    const { visible, state } = selectPostings(make(4));
    expect(visible).toHaveLength(MAX_POSTINGS);
    expect(state).toBe("D3");
  });

  it("2개면 D3, 1개면 D3P(근거 부족), 0개면 D3N", () => {
    expect(selectPostings(make(2)).state).toBe("D3");
    expect(selectPostings(make(1)).state).toBe("D3P");
    expect(selectPostings([])).toEqual({ visible: [], state: "D3N" });
  });

  it("출처 없는 공고는 숨기고 세지 않는다", () => {
    const { visible, state } = selectPostings([...make(1), ...make(1, { id: "no-source", source: "" })]);
    expect(visible.map((p) => p.id)).toEqual(["p-0"]);
    expect(state).toBe("D3P");
  });

  it("마감 시각(한국 시간)이 지난 공고는 숨기고, 시각이 없으면 그날 끝까지 보인다", () => {
    const [timed] = make(1, { deadlineTime: "10:00" });
    const [allDay] = make(1, { id: "all-day" });
    expect(isClosed(timed, new Date("2027-01-06T09:59:00+09:00"))).toBe(false);
    expect(isClosed(timed, new Date("2027-01-06T10:01:00+09:00"))).toBe(true);
    const late = new Date("2027-01-06T18:00:00+09:00");
    expect(selectPostings([timed, allDay], late).visible.map((p) => p.id)).toEqual(["all-day"]);
    expect(selectPostings([timed, allDay], new Date("2027-01-07T00:00:00+09:00")).state).toBe("D3N");
  });
});
