import { act, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import RecommendationsLayout from "@/app/recommendations/layout";
import { recommendedNone, recommendedOne, recommendedThree, withUnknownCert } from "@/mocks/aiResponses";
import type { AiResponse } from "@/mocks/types";
import { saveResult } from "@/lib/session-store";
import { DISCLAIMER, RecommendationResult } from "./recommendation-result";

function renderD2() {
  const Layout = RecommendationsLayout as unknown as (p: { children: React.ReactNode }) => React.ReactElement;
  return render(
    <Layout>
      <RecommendationResult />
    </Layout>,
  );
}

function store(response: AiResponse) {
  saveResult({ conditions: { major: "컴퓨터공학", target_job: "데이터 분석가" }, response });
}

beforeEach(() => sessionStorage.clear());

describe("D2 내 추천", () => {
  it("D2: 응시 가능 3개와 이유, 구분선 아래 제외 목록과 이유, 고지", () => {
    store(recommendedThree);
    const { container } = renderD2();
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D2");
    expect(
      screen.getByText("지금 응시할 수 있는 자격증 3개를 골랐어요. 제외된 자격증은 아래에서 이유와 함께 볼 수 있어요."),
    ).toBeInTheDocument();
    expect(screen.getByText("추천 결과")).toBeInTheDocument();
    expect(screen.getByText("응시 가능한 자격증 3개")).toBeInTheDocument();
    for (const r of recommendedThree.recommendations) expect(screen.getByText(r.reason)).toBeInTheDocument();
    expect(screen.getByText("제외: 정보관리기술사")).toBeInTheDocument();
    expect(screen.getByText(recommendedThree.excluded[0].reason)).toBeInTheDocument();
    expect(container.querySelector("hr")).not.toBeNull();
    expect(screen.getByText(DISCLAIMER)).toBeInTheDocument();
  });

  it("자격증 행은 D3로 이어지고, 제외 행은 이동하지 않는다", () => {
    store(recommendedThree);
    renderD2();
    expect(screen.getByRole("link", { name: /정보처리기사/ })).toHaveAttribute("href", "/certs/info-processing-engineer");
    const excluded = screen.getByRole("list", { name: "제외된 자격증" });
    expect(within(excluded).queryByRole("link")).toBeNull();
  });

  it("D2P: 1개면 1개만 보인다", () => {
    store(recommendedOne);
    const { container } = renderD2();
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D2P");
    expect(screen.getByText("응시 가능한 자격증 1개")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /컴퓨터활용능력 1급/ })).toHaveLength(1);
  });

  it("D2N: 0개면 제외 목록·고지·조건 바꿔 다시 추천(→ D1)", () => {
    store(recommendedNone);
    const { container } = renderD2();
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D2N");
    expect(screen.getByText("제외: 정보보안기사")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "조건 바꿔 다시 추천받기" })).toHaveAttribute("href", "/chat");
    expect(screen.getByText(DISCLAIMER)).toBeInTheDocument();
  });

  it.each([
    ["3개", recommendedThree],
    ["1개", recommendedOne],
    ["0개", recommendedNone],
  ])("고지 문구는 %s일 때도 항상 보인다 (P-09)", (_label, response) => {
    store(response);
    renderD2();
    expect(screen.getAllByTestId("disclaimer")).toHaveLength(1);
  });

  it("응시 가능은 최대 3개, 목록 밖 자격증은 보이지 않는다", () => {
    store({
      ...recommendedThree,
      recommendations: [...recommendedThree.recommendations, { cert_id: "info-security-engineer", reason: "네 번째" }],
    });
    renderD2();
    expect(screen.getByText("응시 가능한 자격증 3개")).toBeInTheDocument();
    expect(screen.queryByText("네 번째")).not.toBeInTheDocument();

    act(() => store(withUnknownCert));
    expect(screen.queryByText(/목록 밖 항목/)).not.toBeInTheDocument();
  });

  it("결과 없이 들어오면 빈 화면이 아니라 D1으로 가는 길이 보이고, 고지도 있다", () => {
    renderD2();
    expect(screen.getByRole("link", { name: "전공·직무로 자격증 추천받기" })).toHaveAttribute("href", "/chat");
    expect(screen.getByText(DISCLAIMER)).toBeInTheDocument();
  });
});
