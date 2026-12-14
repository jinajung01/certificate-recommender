import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { requestRecommendation } from "@/lib/ai";
import { parseAiResponse } from "@/lib/catalog";
import { extractConditions } from "@/lib/extract";
import { resultScreen } from "@/lib/chat-machine";
import { demoScenarios, scenarioToText } from "./demo";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("시연 시나리오 (DEMO-01)", () => {
  it("3개(D2) / 1개(D2P) / 0개(D2N) 시나리오가 있다", () => {
    expect(demoScenarios.map((s) => s.screen)).toEqual(["D2", "D2P", "D2N"]);
  });

  it.each(demoScenarios.map((s) => [s.screen, s] as const))(
    "%s: 채운 문장을 보내면 Mock AI가 기대한 결과를 돌려준다",
    async (screen, scenario) => {
      const text = scenarioToText(scenario);
      const conditions = extractConditions(text);
      expect(conditions).toEqual(scenario.input);
      const pending = requestRecommendation({ user_message: text, ...conditions });
      await vi.runAllTimersAsync();
      const parsed = parseAiResponse(await pending);
      expect(parsed.ok && resultScreen(parsed.response)).toBe(screen);
    },
  );

  it("전공·학력·경력·희망 직무만 담고 이름·학교 이름·연락처는 없다 (P-08)", () => {
    for (const s of demoScenarios) {
      expect(Object.keys(s.input).sort()).toEqual(["career", "education_level", "major", "target_job"]);
      const text = scenarioToText(s);
      expect(text).not.toMatch(/\d{2,3}-\d{3,4}-\d{4}|@|이름|대학교\s*\S+대|학교명/);
      const rest = Object.values(s.input).reduce((t, v) => t.replace(v, ""), text);
      expect(rest.replace(/전공|직무 희망|경력|[,\s]/g, "")).toBe("");
    }
  });
});
