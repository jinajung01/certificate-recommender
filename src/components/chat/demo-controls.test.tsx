import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DELAY_TEXT } from "@/lib/chat-machine";
import { RESULT_STORAGE_KEY } from "@/lib/session-store";
import { demoScenarios, scenarioToText } from "@/mocks/demo";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

import ChatPage from "@/app/chat/page";
import { ChatScreen } from "./chat-screen";

const input = () => screen.getByLabelText("전공과 목표 직무 입력") as HTMLInputElement;
const fillButton = () => screen.getByRole("button", { name: "예시 데이터 채우기" });
const toggle = () => screen.getByRole("switch", { name: "오류 Fallback 체험" });

async function advance(ms: number) {
  await act(() => vi.advanceTimersByTimeAsync(ms));
}
async function clickFill() {
  fireEvent.click(fillButton());
  await advance(300);
}
async function sendNow() {
  fireEvent.click(screen.getByRole("button", { name: "전송" }));
  await act(async () => {});
}

beforeEach(() => {
  vi.useFakeTimers();
  push.mockClear();
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => vi.useRealTimers());

describe("시연 기능 위치", () => {
  it("demo를 켠 D1에서 버튼·토글이 보이고, 토글 기본값은 꺼짐", () => {
    render(<ChatScreen demo />);
    expect(screen.getByText("시연용")).toBeInTheDocument();
    expect(fillButton()).toBeInTheDocument();
    expect(toggle()).not.toBeChecked();
  });

  it("demo 없이 그리면 보이지 않는다", () => {
    render(<ChatScreen />);
    expect(screen.queryByTestId("demo-controls")).toBeNull();
  });

  it("배포되는 D1 화면에는 보이지 않는다 (2026-12-28 소프트 런칭 변경)", () => {
    render(<ChatPage />);
    expect(input()).toBeInTheDocument();
    expect(screen.queryByTestId("demo-controls")).toBeNull();
  });
});

describe("[예시 데이터 채우기] (DEMO-01)", () => {
  it("누를 때마다 다음 시나리오로 차례대로 바뀐다", async () => {
    render(<ChatScreen demo />);
    for (const s of [...demoScenarios, demoScenarios[0]]) {
      await clickFill();
      expect(input().value).toBe(scenarioToText(s));
    }
  });

  it("빠르게 두 번 눌러도 시나리오 하나만 채워진다 (Active)", async () => {
    render(<ChatScreen demo />);
    fireEvent.click(fillButton());
    fireEvent.click(fillButton());
    expect(fillButton()).toBeDisabled();
    await advance(300);
    expect(input().value).toBe(scenarioToText(demoScenarios[0]));
    expect(fillButton()).toBeEnabled();
    await clickFill();
    expect(input().value).toBe(scenarioToText(demoScenarios[1]));
  });

  it("사용자가 쓴 글은 지우지 않고 안내만 한다", async () => {
    render(<ChatScreen demo />);
    fireEvent.change(input(), { target: { value: "제가 쓴 글" } });
    await clickFill();
    expect(input().value).toBe("제가 쓴 글");
    expect(screen.getByRole("status")).toHaveTextContent("입력칸에 쓴 글이 있어");
  });

  it.each([
    [0, 3],
    [1, 1],
    [2, 0],
  ])("시나리오 %i을 채워 보내면 추천 %i개 결과로 이동한다", async (index, count) => {
    render(<ChatScreen demo />);
    for (let i = 0; i <= index; i += 1) await clickFill();
    await sendNow();
    await advance(1200);
    expect(push).toHaveBeenCalledWith("/recommendations");
    expect(JSON.parse(sessionStorage.getItem(RESULT_STORAGE_KEY)!).response.recommendations).toHaveLength(count);
  });
});

describe("[오류 Fallback 체험] (DEMO-02)", () => {
  it("켜고 보내면 5초 뒤 D1-2·입력 유지·[다시 시도], 끄고 다시 시도하면 D2", async () => {
    render(<ChatScreen demo />);
    fireEvent.click(toggle());
    expect(toggle()).toBeChecked();
    await clickFill();
    const text = input().value;
    await sendNow();
    await advance(4999);
    expect(screen.queryByText(DELAY_TEXT)).toBeNull();
    await advance(1);
    expect(screen.getByText(DELAY_TEXT)).toBeInTheDocument();
    expect(screen.getByText(text)).toBeInTheDocument();

    fireEvent.click(toggle());
    fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));
    await act(async () => {});
    await advance(1200);
    expect(push).toHaveBeenCalledWith("/recommendations");
  });

  it("켠 채로 다시 시도하면 다시 D1-2", async () => {
    render(<ChatScreen demo />);
    fireEvent.click(toggle());
    await clickFill();
    await sendNow();
    await advance(5000);
    fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));
    await act(async () => {});
    expect(screen.queryByText(DELAY_TEXT)).toBeNull();
    await advance(5000);
    expect(screen.getByText(DELAY_TEXT)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });
});
