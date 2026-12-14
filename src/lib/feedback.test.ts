import { beforeEach, describe, expect, it } from "vitest";
import { FEEDBACK_STORAGE_KEY, readFeedback, reportFeedback } from "./feedback";

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
});

describe("reportFeedback (P-11 Mock)", () => {
  it("자격증 ID·사유·시각만 기록한다 (P-08)", async () => {
    await reportFeedback({ certId: "info-processing-engineer", reason: "정보가 틀렸어요" }, new Date("2026-12-14T03:00:00Z"));
    const list = readFeedback();
    expect(list).toEqual([
      { certId: "info-processing-engineer", reason: "정보가 틀렸어요", reportedAt: "2026-12-14T03:00:00.000Z" },
    ]);
    expect(Object.keys(list[0]).sort()).toEqual(["certId", "reason", "reportedAt"]);
  });

  it("sessionStorage에만 쌓고 localStorage에는 남기지 않는다", async () => {
    await reportFeedback({ certId: "info-processing-engineer", reason: "공고가 오래됐어요" });
    await reportFeedback({ certId: "info-security-engineer", reason: "직무가 저와 맞지 않아요" });
    expect(readFeedback()).toHaveLength(2);
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.getItem(FEEDBACK_STORAGE_KEY)).not.toBeNull();
  });

  it("깨진 기록은 빈 목록으로 본다", () => {
    sessionStorage.setItem(FEEDBACK_STORAGE_KEY, "{oops");
    expect(readFeedback()).toEqual([]);
  });
});
