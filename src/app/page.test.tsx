import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
import { EXAMPLE_INPUT } from "@/components/home/example-result";
import { getCert } from "@/mocks/certs";
import { recommendByRules } from "@/mocks/recommend-rules";
import HomePage from "./page";

describe("D0 홈 (app-shell: D0 홈 대시보드)", () => {
  beforeEach(() => {
    push.mockClear();
    localStorage.clear();
    sessionStorage.clear();
  });

  it("Day 10 노출 문구를 구성 순서대로 보여 준다", () => {
    const { container } = render(<HomePage />);
    const text = container.textContent ?? "";
    const order = [
      "자격핏",
      "내 조건으로 딸 수 있는 자격증 찾기",
      "안녕하세요! 전공과 목표 직무만 알려 주세요. 지금 응시할 수 있는 자격증을 골라 드리고,",
      "국가기술자격과 국가공인 민간자격을 다뤄요",
      "토익, 오픽 같은 외국어 시험은 다루지 않아요. 직무보다 지원하는 회사에 따라 필요한 시험과 점수가 달라서예요.",
      "나에게 맞는 자격증 추천받기",
      "이미 정한 자격증이 있나요?",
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

  it("서비스 소개(랜딩) 페이지로 돌아가는 링크가 있다", () => {
    render(<HomePage />);
    expect(screen.getByRole("link", { name: "서비스 소개 보기" })).toHaveAttribute(
      "href",
      "https://jagyeok-fit-landing.vercel.app/",
    );
  });

  it("주 버튼은 D1로 가고, 늘 같은 자격증만 열던 보조 버튼은 없다 (home-refresh)", () => {
    render(<HomePage />);
    expect(screen.getByRole("link", { name: "나에게 맞는 자격증 추천받기" })).toHaveAttribute("href", "/chat");
    expect(screen.queryByRole("link", { name: "정한 자격증 정보 보기" })).toBeNull();
  });

  it("예시 결과에 \"예시\" 표시와 조건을 붙이고, 실제 추천 규칙의 결과를 보여 준다 (home-refresh)", () => {
    render(<HomePage />);
    const example = screen.getByRole("region", { name: "이런 결과를 받아요" });
    expect(within(example).getByText("예시")).toBeInTheDocument();
    expect(example).toHaveTextContent("경영학 전공 · 대학교 졸업 · AI PM 희망");
    const { recommendations, excluded } = recommendByRules(EXAMPLE_INPUT);
    expect(recommendations.length).toBeGreaterThan(0);
    for (const row of recommendations) expect(example).toHaveTextContent(getCert(row.cert_id)!.name);
    expect(example).toHaveTextContent(excluded[0].reason);
  });

  it("추천 → 응시 판정 → 공부 계획 → 교재·강의 순서를 보여 준다 (home-refresh)", () => {
    render(<HomePage />);
    const steps = within(screen.getByRole("list", { name: "추천받은 뒤 이어지는 순서" })).getAllByRole("heading");
    expect(steps.map((h) => h.textContent)).toEqual(["자격증 추천", "응시 판정", "공부 계획", "교재·강의"]);
  });

  it("하단 채팅칸은 입력·전송을 쓸 수 있고 준비 중 표시가 없다 (cert-direct-ask)", () => {
    render(<HomePage />);
    expect(screen.getByPlaceholderText("예: 정보처리기사 준비하려고요")).toBeEnabled();
    expect(screen.getByRole("button", { name: "전송" })).toBeEnabled();
    expect(screen.queryByText("준비 중")).toBeNull();
  });

  it("정식 명칭 → D3(?from=home)로 이동한다 (US-03 AC)", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    await user.type(screen.getByPlaceholderText("예: 정보처리기사 준비하려고요"), "정보처리기사 준비하려고요");
    await user.click(screen.getByRole("button", { name: "전송" }));
    expect(push).toHaveBeenCalledWith("/certs/info-processing-engineer?from=home");
  });

  it("줄임말 + Enter → D3로 이동한다 (US-03 AC)", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    await user.type(screen.getByPlaceholderText("예: 정보처리기사 준비하려고요"), "빅분기{Enter}");
    expect(push).toHaveBeenCalledWith("/certs/bigdata-analysis-engineer?from=home");
  });

  it("범위 밖 → \"지금은 국가기술자격과 국가공인 민간자격을 다뤄요\", 이동 없음, 입력 유지 (US-03 AC, P-02)", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    const input = screen.getByPlaceholderText("예: 정보처리기사 준비하려고요");
    await user.type(input, "토익 점수 올리고 싶어요");
    await user.click(screen.getByRole("button", { name: "전송" }));
    expect(screen.getByRole("status")).toHaveTextContent("지금은 국가기술자격과 국가공인 민간자격을 다뤄요");
    expect(push).not.toHaveBeenCalled();
    expect(input).toHaveValue("토익 점수 올리고 싶어요");
  });

  it("못 찾음 → D0E 안내 + 챗봇 링크, 고치면 안내가 사라진다", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    const input = screen.getByPlaceholderText("예: 정보처리기사 준비하려고요");
    await user.type(input, "아무거나 추천해 주세요");
    await user.click(screen.getByRole("button", { name: "전송" }));
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("자격증을 찾지 못했어요");
    expect(within(status).getByRole("link", { name: "나에게 맞는 자격증 추천받기" })).toHaveAttribute("href", "/chat");
    expect(push).not.toHaveBeenCalled();
    await user.type(input, "!");
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("두 자격증 → 하나만 적어 달라는 안내, 이동 없음", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    await user.type(screen.getByPlaceholderText("예: 정보처리기사 준비하려고요"), "정보처리기사랑 빅데이터분석기사");
    await user.click(screen.getByRole("button", { name: "전송" }));
    expect(screen.getByRole("status")).toHaveTextContent("자격증 이름을 하나만 적어 주세요.");
    expect(push).not.toHaveBeenCalled();
  });

  it("빈 입력은 아무 일도 일어나지 않는다", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    await user.click(screen.getByRole("button", { name: "전송" }));
    expect(push).not.toHaveBeenCalled();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("전송을 빠르게 두 번 눌러도 이동은 한 번 (Active)", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    await user.type(screen.getByPlaceholderText("예: 정보처리기사 준비하려고요"), "정처기");
    const send = screen.getByRole("button", { name: "전송" });
    await user.dblClick(send);
    expect(push).toHaveBeenCalledTimes(1);
    expect(send).toBeDisabled();
  });

  it("입력 문장을 브라우저 저장소에 남기지 않는다 (P-08)", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    await user.type(screen.getByPlaceholderText("예: 정보처리기사 준비하려고요"), "정보처리기사 준비하려고요{Enter}");
    const stored = JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage });
    expect(stored).not.toContain("준비하려고요");
  });

  it("로그인 없이 열리고, 개인정보(이름·학교·연락처) 입력칸이 없다 (P-01, P-08)", () => {
    const { container } = render(<HomePage />);
    expect(container.textContent).not.toMatch(/로그인|회원가입/);
    const inputs = container.querySelectorAll("input, textarea, select");
    expect(inputs).toHaveLength(1);
    expect(container.querySelector('input[type="email"], input[type="tel"], input[type="password"]')).toBeNull();
  });
});
