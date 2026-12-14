import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("D0 홈 (app-shell: D0 홈 대시보드)", () => {
  it("Day 10 노출 문구를 구성 순서대로 보여 준다", () => {
    const { container } = render(<HomePage />);
    const text = container.textContent ?? "";
    const order = [
      "자격핏",
      "내 조건으로 딸 수 있는 자격증 찾기",
      "안녕하세요! 전공과 목표 직무만 알려 주세요. 지금 응시할 수 있는 자격증을 골라 드리고,",
      "국가기술자격만 다뤄요",
      "전공·직무로 자격증 추천받기",
      "정한 자격증 정보 보기",
    ];
    const positions = order.map((s) => text.replace(/\s+/g, " ").indexOf(s.replace(/\s+/g, " ")));
    expect(positions.every((p) => p >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  it("제목 위에 서비스명 자격핏 (JAGYEOK FIT)을 보여 준다", () => {
    render(<HomePage />);
    const name = screen.getByTestId("service-name");
    expect(name).toHaveTextContent("자격핏");
    expect(name).toHaveTextContent("JAGYEOK FIT");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("내 조건으로 딸 수 있는 자격증 찾기");
  });

  it("주 버튼은 D1, 보조 버튼은 D3(임시: 정보처리기사)로 간다", () => {
    render(<HomePage />);
    expect(screen.getByRole("link", { name: "전공·직무로 자격증 추천받기" })).toHaveAttribute("href", "/chat");
    expect(screen.getByRole("link", { name: "정한 자격증 정보 보기" })).toHaveAttribute(
      "href",
      "/certs/info-processing-engineer?from=home",
    );
  });

  it("하단 채팅칸은 비활성이라 눌러도 이동하거나 오류가 나지 않는다 (KAN-6 범위)", () => {
    render(<HomePage />);
    expect(screen.getByPlaceholderText("예: 정보처리기사 준비하려고요")).toBeDisabled();
    expect(screen.getByRole("button", { name: "전송" })).toBeDisabled();
  });

  it("하단 채팅칸에 준비 중 표시가 있고 입력칸이 그 안내를 가리킨다", () => {
    render(<HomePage />);
    expect(screen.getByText("준비 중")).toBeInTheDocument();
    const input = screen.getByPlaceholderText("예: 정보처리기사 준비하려고요");
    expect(input).toHaveAccessibleDescription(/준비 중/);
  });

  it("로그인 없이 열리고, 개인정보(이름·학교·연락처) 입력칸이 없다 (P-01, P-08)", () => {
    const { container } = render(<HomePage />);
    expect(container.textContent).not.toMatch(/로그인|회원가입/);
    const inputs = container.querySelectorAll("input, textarea, select");
    expect(inputs).toHaveLength(1);
    expect(container.querySelector('input[type="email"], input[type="tel"], input[type="password"]')).toBeNull();
  });
});
