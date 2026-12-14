import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const pathname = vi.hoisted(() => ({ current: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

import { TopTabs } from "./top-tabs";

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
    expect(current[0].className).toContain("border-accent-line");
  });

  it("자격증 상세처럼 탭이 아닌 화면에서는 밑줄 탭이 없다", () => {
    pathname.current = "/certs/info-processing-engineer";
    render(<TopTabs />);
    expect(screen.getAllByRole("link").some((a) => a.getAttribute("aria-current") === "page")).toBe(false);
  });
});
