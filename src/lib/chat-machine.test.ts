import { describe, expect, it } from "vitest";
import { needEducation, needTargetJob, outOfScope, recommendedNone, recommendedOne, recommendedThree } from "@/mocks/aiResponses";
import { DELAY_TEXT, LIMIT_TEXT, OUT_OF_SCOPE_TEXT, chatReducer, initialChatState, resultScreen, type ChatState } from "./chat-machine";

const sent = (): ChatState => chatReducer(initialChatState, { type: "SEND", text: "컴퓨터공학 전공이에요." });

describe("대화 상태 머신 (design 1)", () => {
  it("처음은 idle(D1)이고 첫 안내 말풍선이 있다", () => {
    expect(initialChatState.phase).toBe("idle");
    expect(initialChatState.messages).toHaveLength(1);
  });

  it("보내면 loading(D1L)이 되고 사용자 말풍선이 생긴다", () => {
    const s = sent();
    expect(s.phase).toBe("loading");
    expect(s.messages.at(-1)).toMatchObject({ role: "user", text: "컴퓨터공학 전공이에요." });
  });

  it("need_more_info → needMoreInfo(D1-1)와 질문", () => {
    const s = chatReducer(sent(), { type: "RESPONSE", response: needTargetJob });
    expect(s.phase).toBe("needMoreInfo");
    expect(s.question?.field).toBe("target_job");
    const edu = chatReducer(chatReducer(s, { type: "SEND", text: "데이터 분석가" }), { type: "RESPONSE", response: needEducation });
    expect(edu.question?.options).toHaveLength(5);
  });

  it("out_of_scope → 범위 안내 (P-02)", () => {
    const s = chatReducer(sent(), { type: "RESPONSE", response: outOfScope });
    expect(s.phase).toBe("outOfScope");
    expect(s.messages.at(-1)).toMatchObject({ kind: "text", text: OUT_OF_SCOPE_TEXT });
  });

  it("recommended → done(D2로 이동)", () => {
    expect(chatReducer(sent(), { type: "RESPONSE", response: recommendedThree }).phase).toBe("done");
  });

  it("5초 초과·실패 → delayed(D1-2), 사용자 말풍선은 그대로", () => {
    const s = chatReducer(sent(), { type: "DELAYED" });
    expect(s.phase).toBe("delayed");
    expect(s.messages.some((m) => m.role === "user")).toBe(true);
    expect(s.messages.at(-1)).toMatchObject({ kind: "delay", text: DELAY_TEXT });
    // 이미 지연 안내가 떠 있으면 늦게 온 실패가 안내를 겹쳐 띄우지 않는다
    expect(chatReducer(s, { type: "FAILED" })).toBe(s);
  });

  it("다시 시도 → 지연 안내를 지우고 loading, 늦게 온 정상 응답은 그대로 반영", () => {
    const delayed = chatReducer(sent(), { type: "DELAYED" });
    const retried = chatReducer(delayed, { type: "RETRY" });
    expect(retried.phase).toBe("loading");
    expect(retried.messages.some((m) => m.role === "ai" && m.kind === "delay")).toBe(false);
    expect(chatReducer(delayed, { type: "RESPONSE", response: recommendedOne }).phase).toBe("done");
  });

  it("하루 10회 초과 → limitReached와 안내 (P-07)", () => {
    const s = chatReducer(initialChatState, { type: "LIMIT" });
    expect(s.phase).toBe("limitReached");
    expect(s.messages.at(-1)).toMatchObject({ text: LIMIT_TEXT });
  });
});

describe("resultScreen (design 2)", () => {
  it("3개 D2 / 1~2개 D2P / 0개 D2N", () => {
    expect(resultScreen(recommendedThree)).toBe("D2");
    expect(resultScreen(recommendedOne)).toBe("D2P");
    expect(resultScreen({ ...recommendedThree, recommendations: recommendedThree.recommendations.slice(0, 2) })).toBe("D2P");
    expect(resultScreen(recommendedNone)).toBe("D2N");
  });
});
