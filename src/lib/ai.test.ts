import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { malformedResponse, needEducation, needMajor, needTargetJob, outOfScope, recommendedNone, recommendedOne, recommendedThree } from "@/mocks/aiResponses";
import { parseAiResponse } from "./catalog";
import { RequestAbortedError, pickMockResponse, requestRecommendation } from "./ai";

describe("requestRecommendation (AI 호출 함수: 정상·지연·형식 오류)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const input = {
    user_message: "컴퓨터공학 전공, 데이터 분석 직무 희망",
    major: "컴퓨터공학",
    target_job: "데이터 분석가",
    education_level: "대학교 졸업(예정)" as const,
  };

  it("정상: 정해진 시간 뒤 형식에 맞는 응답을 준다", async () => {
    const promise = requestRecommendation(input, { latencyMs: 1000 });
    await vi.advanceTimersByTimeAsync(1000);
    const raw = await promise;
    expect(raw).toBe(recommendedThree);
    expect(parseAiResponse(raw).ok).toBe(true);
  });

  it("지연: hang이면 5초가 지나도 응답하지 않는다 (D1-2 재현용, P-12)", async () => {
    const settled = vi.fn();
    requestRecommendation(input, { behavior: "hang" }).then(settled, settled);
    await vi.advanceTimersByTimeAsync(5100);
    expect(settled).not.toHaveBeenCalled();
  });

  it("지연 중 취소하면 RequestAbortedError로 끝난다", async () => {
    const controller = new AbortController();
    const promise = requestRecommendation(input, { behavior: "hang", signal: controller.signal });
    controller.abort();
    await expect(promise).rejects.toBeInstanceOf(RequestAbortedError);
  });

  it("형식 오류: 읽을 수 없는 응답을 주고, 읽으면 실패가 된다", async () => {
    const promise = requestRecommendation(input, { behavior: "malformed", latencyMs: 10 });
    await vi.advanceTimersByTimeAsync(10);
    const raw = await promise;
    expect(raw).toBe(malformedResponse);
    expect(parseAiResponse(raw).ok).toBe(false);
  });
});

describe("pickMockResponse", () => {
  it("학력으로 시나리오를 고른다: 3개 / 1개 / 0개", () => {
    const base = { user_message: "", major: "컴퓨터공학", target_job: "데이터 분석가" };
    expect(pickMockResponse({ ...base, education_level: "대학교 졸업(예정)" })).toBe(recommendedThree);
    expect(pickMockResponse({ ...base, education_level: "고등학교 졸업" })).toBe(recommendedOne);
    expect(pickMockResponse({ ...base, education_level: "대학교 재학" })).toBe(recommendedNone);
  });

  it("전공이 없으면 전공 질문을 먼저 한다", () => {
    expect(pickMockResponse({ user_message: "데이터 분석 직무 희망", target_job: "데이터 분석" })).toBe(needMajor);
  });

  it("직무가 없으면 직무 질문, 학력이 없으면 학력 질문", () => {
    expect(pickMockResponse({ user_message: "컴퓨터공학 전공이에요", major: "컴퓨터공학" })).toBe(needTargetJob);
    expect(pickMockResponse({ user_message: "", major: "컴퓨터공학", target_job: "데이터 분석가" })).toBe(needEducation);
  });

  it("국가기술자격 밖 질문은 out_of_scope (P-02)", () => {
    expect(pickMockResponse({ user_message: "토익 점수 올리는 법 알려 줘" })).toBe(outOfScope);
  });
});
