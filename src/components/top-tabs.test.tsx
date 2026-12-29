import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const pathname = vi.hoisted(() => ({ current: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

import { TopTabs } from "./top-tabs";

/** 지금 보이는 밑줄이 있는 탭 이름 */
const visibleUnderlines = () =>
  screen
    .getAllByRole("link")
    .filter((a) => !a.querySelector("[data-underline]")!.classList.contains("opacity-0"))
    .map((a) => a.textContent);

describe("TopTabs (app-shell: 상단 탭 이동)", () => {
  beforeEach(() => {
    pathname.current = "/";
  });

  it("홈 / AI 챗봇 / 내 추천 탭이 D0·D1·D2 주소로 이어진다", () => {
    render(<TopTabs />);
    expect(screen.getByRole("link", { name: "홈" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "AI 챗봇" })).toHaveAttribute("href", "/chat");
    expect(screen.getByRole("link", { name: "내 추천" })).toHaveAttribute("href", "/recommendations");
  });

  it.each([
    ["/", "홈"],
    ["/chat", "AI 챗봇"],
    ["/recommendations", "내 추천"],
  ])("%s에서는 %s 탭만 현재 탭(밑줄)이다", (path, label) => {
    pathname.current = path;
    render(<TopTabs />);
    const current = screen.getAllByRole("link").filter((a) => a.getAttribute("aria-current") === "page");
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent(label);
    expect(visibleUnderlines()).toEqual([label]);
  });

  it("자격증 상세처럼 탭이 아닌 화면에서는 밑줄 탭이 없다", () => {
    pathname.current = "/certs/info-processing-engineer";
    render(<TopTabs />);
    expect(screen.getAllByRole("link").some((a) => a.getAttribute("aria-current") === "page")).toBe(false);
    expect(visibleUnderlines()).toEqual([]);
  });

  describe("밑줄 움직임 (tab-underline-slide)", () => {
    const animate = vi.fn();
    const move = (from: string, to: string) => {
      pathname.current = from;
      const { rerender } = render(<TopTabs />);
      expect(animate).not.toHaveBeenCalled();
      pathname.current = to;
      rerender(<TopTabs />);
    };

    beforeEach(() => {
      animate.mockReset();
      Element.prototype.animate = animate;
      Element.prototype.getAnimations = () => [];
      // 탭마다 100px씩 떨어져 있다고 본다
      vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
        const index = screen.getAllByRole("link").indexOf(this.closest("a")!);
        return { left: index * 100, width: 100 } as DOMRect;
      });
    });
    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
      Reflect.deleteProperty(Element.prototype, "animate");
      Reflect.deleteProperty(Element.prototype, "getAnimations");
    });

    it("탭을 옮기면 이전 탭 자리에서 새 탭으로 미끄러진다", () => {
      move("/", "/recommendations");
      expect(animate).toHaveBeenCalledTimes(1);
      expect(animate.mock.calls[0][0][0]).toEqual({ transform: "translateX(-200px) scaleX(1)" });
      expect(visibleUnderlines()).toEqual(["내 추천"]);
    });

    it("탭이 아닌 화면으로 가면 옆으로 움직이지 않고 흐려진다", () => {
      move("/recommendations", "/certs/info-processing-engineer");
      expect(animate).toHaveBeenCalledTimes(1);
      expect(animate.mock.calls[0][0]).toEqual([{ opacity: 1 }, { opacity: 0 }]);
    });

    it("같은 탭 안의 이동과 움직임 줄이기에서는 움직이지 않는다", () => {
      move("/certs/a", "/certs/a/plan");
      expect(animate).not.toHaveBeenCalled();
      cleanup();
      vi.stubGlobal("matchMedia", () => ({ matches: true }));
      move("/", "/chat");
      expect(animate).not.toHaveBeenCalled();
      expect(visibleUnderlines()).toEqual(["AI 챗봇"]);
    });
  });
});
