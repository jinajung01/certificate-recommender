import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MockBehavior } from "@/lib/ai";
import {
  CANCEL_TEXT,
  DELAY_HELP_TEXT,
  DELAY_REASON_TEXT,
  DELAY_TEXT,
  EXAMPLE_LABEL,
  EXAMPLE_MESSAGES,
  FALLBACK_HELP_TEXT,
  FALLBACK_LINK_TEXT,
  GREETING,
  LIMIT_TEXT,
  OUT_OF_SCOPE_TEXT,
  QNET_URL,
} from "@/lib/chat-machine";
import { toDisplayable } from "@/lib/catalog";
import { selectMaterials } from "@/lib/materials";
import { nextExam } from "@/lib/next-exam";
import { RESULT_STORAGE_KEY } from "@/lib/session-store";
import { USAGE_STORAGE_KEY, kstDate } from "@/lib/usage-limit";
import { certs } from "@/mocks/certs";
import { schedules } from "@/mocks/schedules";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const aiSpy = vi.hoisted(() => ({ calls: 0 }));
vi.mock("@/lib/ai", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/ai")>();
  return {
    ...actual,
    requestRecommendation: (...args: Parameters<typeof actual.requestRecommendation>) => {
      aiSpy.calls += 1;
      return actual.requestRecommendation(...args);
    },
  };
});

/** 하루 10회 제한 스위치. 기본은 배포본과 같은 값, 다시 켰을 때의 동작은 true로 확인한다 */
const limit = vi.hoisted(() => ({ enabled: undefined as boolean | undefined }));
vi.mock("@/lib/usage-limit", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/usage-limit")>();
  return { ...actual, canRecommend: (now?: Date) => actual.canRecommend(now, limit.enabled) };
});

import { ChatScreen, LOADING_HINT, LOADING_STEPS } from "./chat-screen";

const LATENCY = 1200;

async function advance(ms: number) {
  await act(() => vi.advanceTimersByTimeAsync(ms));
}

async function flush() {
  await act(async () => {});
}

function input() {
  return screen.getByLabelText("전공과 목표 직무 입력") as HTMLInputElement;
}

async function type(text: string) {
  fireEvent.change(input(), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: "전송" }));
  await flush();
}

function setUsage(count: number) {
  localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify({ date: kstDate(), count }));
}

function usage() {
  return JSON.parse(localStorage.getItem(USAGE_STORAGE_KEY) ?? '{"count":0}').count as number;
}

beforeEach(() => {
  vi.useFakeTimers();
  push.mockClear();
  aiSpy.calls = 0;
  limit.enabled = undefined;
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => vi.useRealTimers());

describe("D1 AI 챗봇", () => {
  it("첫 안내 말풍선과 입력칸 안내를 Day 10 문구로 보여 준다", () => {
    render(<ChatScreen />);
    expect(screen.getByText(GREETING)).toBeInTheDocument();
    expect(input()).toHaveAttribute("placeholder", "예: 컴퓨터공학 전공, 데이터 분석 직무 희망, 대학교 졸업");
  });

  it("조건이 모두 있으면 D1L을 거쳐 D2로 간다 (1분 이내, NFR-01)", async () => {
    render(<ChatScreen />);
    await type("컴퓨터공학 전공, 데이터 분석 직무 희망, 대학교 졸업 예정");
    expect(screen.getByText("컴퓨터공학 전공, 데이터 분석 직무 희망, 대학교 졸업 예정")).toBeInTheDocument();
    expect(screen.getByTestId("chat-loading")).toBeInTheDocument();
    expect(input().value).toBe("");
    // 기다리는 동안 지금 하는 일과 예상 시간을 알려 준다
    expect(screen.getByTestId("loading-step")).toHaveTextContent(LOADING_STEPS[0].text);
    expect(screen.getByText(LOADING_HINT)).toBeInTheDocument();
    await advance(LOADING_STEPS[1].afterMs);
    expect(screen.getByTestId("loading-step")).toHaveTextContent(LOADING_STEPS[1].text);

    await advance(LATENCY - LOADING_STEPS[1].afterMs);
    expect(push).toHaveBeenCalledWith("/recommendations");
    expect(LATENCY).toBeLessThan(60_000);
    const stored = JSON.parse(sessionStorage.getItem(RESULT_STORAGE_KEY)!);
    expect(stored.response.recommendations).toHaveLength(3);
    expect(Object.keys(stored.conditions).sort()).toEqual(["education_level", "major", "target_job"]);
    expect(usage()).toBe(1);
  });

  it("직무가 빠지면 D1-1 직무 버튼, 학력이 필요하면 학력 버튼 5개를 묻고 D2로 간다 (P-04)", async () => {
    render(<ChatScreen />);
    await type("컴퓨터공학 전공이에요.");
    await advance(LATENCY);
    expect(screen.getByText(/^어떤 일을 하고 싶으세요\?\s+버튼에 없으면 직접 써 주세요\. 예: 마케팅, 서비스 운영, 인사, 영상 편집$/)).toBeInTheDocument();
    for (const label of ["PM·기획", "데이터 분석가", "엔지니어", "디자인", "아직 모르겠어요"]) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole("button", { name: "데이터 분석가" }));
    await flush();
    await advance(LATENCY);
    expect(screen.getByText("최종 학력을 골라 주세요.")).toBeInTheDocument();
    const group = screen.getByRole("group", { name: "선택지" });
    expect(group.querySelectorAll("button")).toHaveLength(5);
    // 이미 졸업한 사람도 자기 선택지를 알아볼 수 있게 풀어 쓴다
    expect(screen.getByRole("button", { name: "대학교 졸업 (예정 포함)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "전문대 졸업 (예정 포함)" })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/학교 이름|학교명/);
    expect(document.querySelectorAll("input")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "고등학교 졸업" }));
    await flush();
    await advance(LATENCY);
    expect(push).toHaveBeenCalledWith("/recommendations");
    expect(JSON.parse(sessionStorage.getItem(RESULT_STORAGE_KEY)!).response.recommendations).toHaveLength(3);
  });

  it("D1-1에서 버튼 대신 직무를 직접 입력해도 이어진다", async () => {
    render(<ChatScreen />);
    await type("컴퓨터공학 전공이에요.");
    await advance(LATENCY);
    await type("백엔드 개발");
    await advance(LATENCY);
    expect(screen.getByText("최종 학력을 골라 주세요.")).toBeInTheDocument();
  });

  it("[아직 모르겠어요]를 눌러도 D2까지 간다 (기준은 확인 필요)", async () => {
    render(<ChatScreen />);
    await type("컴퓨터공학 전공, 대학교 졸업 예정");
    await advance(LATENCY);
    fireEvent.click(screen.getByRole("button", { name: "아직 모르겠어요" }));
    await flush();
    await advance(LATENCY);
    expect(push).toHaveBeenCalledWith("/recommendations");
  });

  it("범위 밖 질문은 안내만 하고 D2로 가지 않는다 (P-02)", async () => {
    render(<ChatScreen />);
    await type("토익 점수 올리고 싶어요");
    await advance(LATENCY);
    expect(screen.getByText(OUT_OF_SCOPE_TEXT)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
    expect(usage()).toBe(0);
  });
});

describe("D1-2 지연·실패 (P-12, AI 명세 ⑤)", () => {
  it("5초가 지나면 지연 안내와 [다시 시도], 입력 내용(사용자 말풍선)은 그대로", async () => {
    let behavior: MockBehavior = "hang";
    render(<ChatScreen getBehavior={() => behavior} />);
    await type("컴퓨터공학 전공, 데이터 분석 직무 희망, 대학교 졸업 예정");
    await advance(4999);
    expect(screen.queryByText(DELAY_TEXT)).not.toBeInTheDocument();
    await advance(1);
    expect(screen.getByText(DELAY_TEXT)).toBeInTheDocument();
    // P-12 문구 아래에 왜 멈췄는지와 [다시 시도]가 하는 일을 알려 준다
    expect(screen.getByTestId("delay-help")).toHaveTextContent(DELAY_REASON_TEXT.timeout);
    expect(screen.getByTestId("delay-help")).toHaveTextContent(DELAY_HELP_TEXT);
    expect(screen.getByText("컴퓨터공학 전공, 데이터 분석 직무 희망, 대학교 졸업 예정")).toBeInTheDocument();

    behavior = "normal";
    fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));
    await flush();
    await advance(LATENCY);
    expect(push).toHaveBeenCalledWith("/recommendations");
  });

  it("형식 오류면 한 번 다시 요청하고, 또 실패하면 D1-2를 보여 준다. 자격증은 지어내지 않는다", async () => {
    render(<ChatScreen getBehavior={() => "malformed"} />);
    await type("컴퓨터공학 전공, 데이터 분석 직무 희망, 대학교 졸업 예정");
    await advance(LATENCY);
    expect(aiSpy.calls).toBe(2);
    await advance(LATENCY);
    expect(screen.getByText(DELAY_TEXT)).toBeInTheDocument();
    expect(screen.getByTestId("delay-help")).toHaveTextContent(DELAY_REASON_TEXT.invalid);
    expect(push).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(RESULT_STORAGE_KEY)).toBeNull();
  });

  it("다시 시도도 실패하면 D1-2가 다시 보인다", async () => {
    render(<ChatScreen getBehavior={() => "hang"} />);
    await type("컴퓨터공학 전공, 데이터 분석 직무 희망, 대학교 졸업 예정");
    await advance(5000);
    fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));
    await flush();
    expect(screen.queryByText(DELAY_TEXT)).not.toBeInTheDocument();
    await advance(5000);
    expect(screen.getAllByText(DELAY_TEXT)).toHaveLength(1);
  });
});

describe("Active(중복 클릭 방지)", () => {
  it("전송을 빠르게 두 번 눌러도 말풍선·요청은 한 번", async () => {
    render(<ChatScreen />);
    fireEvent.change(input(), { target: { value: "컴퓨터공학 전공이에요." } });
    const send = screen.getByRole("button", { name: "전송" });
    fireEvent.click(send);
    fireEvent.click(send);
    await flush();
    expect(screen.getAllByText("컴퓨터공학 전공이에요.")).toHaveLength(1);
    expect(aiSpy.calls).toBe(1);
  });

  it("선택 버튼을 빠르게 두 번 눌러도 답은 한 번", async () => {
    render(<ChatScreen />);
    await type("컴퓨터공학 전공이에요.");
    await advance(LATENCY);
    const before = aiSpy.calls;
    const button = screen.getByRole("button", { name: "데이터 분석가" });
    fireEvent.click(button);
    fireEvent.click(button);
    await flush();
    expect(aiSpy.calls - before).toBe(1);
    expect(screen.getAllByText("데이터 분석가")).toHaveLength(1);
  });

  it("[다시 시도]를 빠르게 두 번 눌러도 요청은 한 번", async () => {
    render(<ChatScreen getBehavior={() => "hang"} />);
    await type("컴퓨터공학 전공, 데이터 분석 직무 희망, 대학교 졸업 예정");
    await advance(5000);
    const before = aiSpy.calls;
    const retry = screen.getByRole("button", { name: "다시 시도" });
    fireEvent.click(retry);
    fireEvent.click(retry);
    await flush();
    expect(aiSpy.calls - before).toBe(1);
  });
});

describe("하루 10회 제한 (P-07)", () => {
  const FULL = "컴퓨터공학 전공, 데이터 분석 직무 희망, 대학교 졸업 예정";

  it("지금은 꺼져 있어 이미 10번을 다 쓴 브라우저도 바로 추천받는다 (2026-12-30)", async () => {
    setUsage(10);
    render(<ChatScreen />);
    await type(FULL);
    await advance(LATENCY);
    expect(screen.queryByText(LIMIT_TEXT)).not.toBeInTheDocument();
    expect(push).toHaveBeenCalledWith("/recommendations");
    expect(usage()).toBe(11);
  });

  it("다시 켜면 10회째는 정상 추천, 11회째는 안내만 보이고 AI 호출이 없다. 입력 내용은 남는다", async () => {
    limit.enabled = true;
    setUsage(9);
    render(<ChatScreen />);
    await type(FULL);
    await advance(LATENCY);
    expect(push).toHaveBeenCalledTimes(1);
    expect(usage()).toBe(10);

    const callsBefore = aiSpy.calls;
    await type(FULL);
    expect(screen.getByText(LIMIT_TEXT)).toBeInTheDocument();
    expect(aiSpy.calls).toBe(callsBefore);
    expect(input().value).toBe(FULL);
  });

  it("추가 질문·범위 밖·실패는 세지 않는다", async () => {
    let behavior: MockBehavior = "normal";
    setUsage(9);
    render(<ChatScreen getBehavior={() => behavior} />);
    await type("컴퓨터공학 전공이에요."); // D1-1
    await advance(LATENCY);
    await type("토익 점수"); // 범위 밖
    await advance(LATENCY);
    behavior = "hang";
    await type(FULL); // 실패
    await advance(5000);
    expect(usage()).toBe(9);

    behavior = "normal";
    fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));
    await flush();
    await advance(LATENCY);
    expect(usage()).toBe(10); // 다시 시도 성공이 10회째
  });
});

describe("AI 3장면 보강 (2026-12-18, 13일차 기준)", () => {
  it("D1-2에 대체 수단 [Q-Net에서 직접 찾아보기]가 있고, 안내 창을 거쳐 Q-Net을 연다", async () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    render(<ChatScreen getBehavior={() => "hang"} />);
    await type("컴퓨터공학 전공, 데이터 분석 직무 희망, 대학교 졸업 예정");
    await advance(5000);
    expect(screen.getByText(FALLBACK_HELP_TEXT)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: FALLBACK_LINK_TEXT }));
    await flush();
    fireEvent.click(screen.getByRole("button", { name: "이동하기" }));
    expect(open).toHaveBeenCalledWith(QNET_URL, "_blank", "noopener,noreferrer");
    open.mockRestore();
  });

  it("D1L [취소]: 요청을 멈추고, 보낸 글을 입력칸에 돌려놓고, 결과로 가지 않으며 횟수도 세지 않는다", async () => {
    render(<ChatScreen getBehavior={() => "normal"} />);
    const sent = "컴퓨터공학 전공, 데이터 분석 직무 희망, 대학교 졸업 예정";
    await type(sent);
    expect(screen.getByTestId("chat-loading")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "취소" }));
    await flush();
    expect(screen.queryByTestId("chat-loading")).not.toBeInTheDocument();
    expect(screen.getByText(CANCEL_TEXT)).toBeInTheDocument();
    expect(input().value).toBe(sent);
    await advance(6000);
    expect(push).not.toHaveBeenCalled();
    expect(screen.queryByText(DELAY_TEXT)).not.toBeInTheDocument();
    expect(usage()).toBe(0);
    // 취소 뒤에도 다시 보낼 수 있다
    fireEvent.click(screen.getByRole("button", { name: "전송" }));
    await flush();
    await advance(LATENCY);
    expect(push).toHaveBeenCalledWith("/recommendations");
  });
});

describe("예시 문장 눌러서 보내기 (chat-example-tap)", () => {
  const examples = () => screen.queryByRole("group", { name: EXAMPLE_LABEL });

  it.each(EXAMPLE_MESSAGES)("'%s'를 누르면 바로 추천으로 가고, 추천 3개의 정보가 모두 채워져 있다", async (example) => {
    render(<ChatScreen />);
    fireEvent.click(screen.getByRole("button", { name: example }));
    await flush();
    expect(screen.getByText(example)).toBeInTheDocument();
    expect(examples()).toBeNull();
    await advance(LATENCY);
    expect(push).toHaveBeenCalledWith("/recommendations");

    const { recommendations } = JSON.parse(sessionStorage.getItem(RESULT_STORAGE_KEY)!).response;
    expect(recommendations).toHaveLength(3);
    for (const { cert_id } of recommendations as { cert_id: string }[]) {
      const cert = certs.find((c) => c.id === cert_id)!;
      const schedule = schedules.find((s) => s.certId === cert_id);
      // SQLD는 2027년 시험일이 아직 공지되지 않아 "확인 중"이다 (job-question). 나오면 이 예외를 지운다
      expect(cert_id === "sqld" ? ["date", "always", "checking"] : ["date", "always"], cert_id).toContain(nextExam(cert, schedule).kind);
      // 실기가 없는 시험(SQLD)은 필기만 본다
      const practical = schedule?.writtenOnly ? [] : [schedule?.practicalFee, schedule?.practicalStudy];
      for (const field of [schedule?.writtenFee, schedule?.writtenStudy, ...practical]) {
        expect(toDisplayable<unknown>(field).status, cert_id).toBe("shown");
      }
      // 교재와 강의가 모두 있음
      expect(selectMaterials(cert_id).state, cert_id).toBe("D5");
    }
  });

  it("빠르게 두 번 눌러도 요청은 한 번", async () => {
    render(<ChatScreen />);
    const button = screen.getByRole("button", { name: EXAMPLE_MESSAGES[0] });
    fireEvent.click(button);
    fireEvent.click(button);
    await flush();
    expect(aiSpy.calls).toBe(1);
  });

  it("직접 써서 보내도 예시가 사라지고, 입력칸에 쓰던 글은 예시를 눌러도 남는다", async () => {
    const { unmount } = render(<ChatScreen />);
    await type("컴퓨터공학 전공이에요.");
    expect(examples()).toBeNull();
    unmount();

    render(<ChatScreen />);
    fireEvent.change(input(), { target: { value: "쓰던 글" } });
    fireEvent.click(screen.getByRole("button", { name: EXAMPLE_MESSAGES[0] }));
    await flush();
    expect(input().value).toBe("쓰던 글");
  });
});
