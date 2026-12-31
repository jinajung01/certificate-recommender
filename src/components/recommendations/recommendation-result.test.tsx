import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { eligibilityRules } from "@/mocks/eligibility-rules";
import RecommendationsLayout from "@/app/recommendations/layout";
import { recommendedNone, recommendedOne, recommendedThree, withUnknownCert } from "@/mocks/aiResponses";
import { recommendByRules } from "@/mocks/recommend-rules";
import type { AiResponse } from "@/mocks/types";
import { saveResult } from "@/lib/session-store";
import type { Conditions } from "@/lib/extract";
import { ENGLISH_TITLE } from "./english-tests";
import { demoScenarios } from "@/mocks/demo";
import {
  CARD_AVAILABLE,
  CARD_CHECK,
  COPY_DONE,
  COPY_FAILED,
  DISCLAIMER,
  EXCLUDED_CHECK_TITLE,
  EXCLUDED_TITLE,
  MORE_DONE,
  MORE_LABEL,
  MORE_STEP,
  NOT_ENTERED,
  RecommendationResult,
  TOAST_MS,
} from "./recommendation-result";

function renderD2() {
  const Layout = RecommendationsLayout as unknown as (p: { children: React.ReactNode }) => React.ReactElement;
  return render(
    <Layout>
      <RecommendationResult />
    </Layout>,
  );
}

function store(response: AiResponse, conditions: Conditions = { major: "컴퓨터공학", target_job: "데이터 분석가" }) {
  saveResult({ conditions, response });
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
    expect(screen.getByText("응시 가능 3개")).toBeInTheDocument();
    for (const r of recommendedThree.recommendations) expect(screen.getByText(r.reason)).toBeInTheDocument();
    expect(screen.getByText("제외: 정보관리기술사")).toBeInTheDocument();
    expect(screen.getByText(recommendedThree.excluded[0].reason)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: EXCLUDED_TITLE })).toBeInTheDocument();
    expect(screen.getByText(DISCLAIMER)).toBeInTheDocument();
  });

  it("제외된 자격증이 없으면 제외 목록을 안내하지 않는다", () => {
    store({ ...recommendedOne, excluded: [] });
    renderD2();
    expect(screen.getByText("지금 응시할 수 있는 자격증 2개를 골랐어요.")).toBeInTheDocument();
    expect(document.body.textContent).not.toContain("제외된");
  });

  it("시행처 확인이 필요한 추천은 '응시 가능'이라고 하지 않는다", () => {
    const response = recommendByRules({ user_message: "", major: "조형예술", target_job: "AI PM", education_level: "대학교 졸업(예정)" });
    store(response);
    renderD2();
    const badges = screen.getAllByTestId("card-badge").map((b) => b.textContent);
    expect(badges).toEqual(response.recommendations.map((r) => (r.reason.includes("시행처에서") ? CARD_CHECK : CARD_AVAILABLE)));
    expect(badges).toContain(CARD_CHECK);
    expect(document.body.textContent).not.toContain("지금 응시할 수 있는 자격증");
  });

  it("응시할 수도 있는 제외 자격증은 '지금은 안 돼요' 아래에 두지 않는다", () => {
    const excluded = [{ cert_id: "info-processing-engineer", reason: "응시할 수도 있어요. 시행처에서 응시 자격을 확인해 주세요." }];
    store({ ...recommendedOne, excluded });
    renderD2();
    expect(screen.getByRole("heading", { name: EXCLUDED_CHECK_TITLE })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: EXCLUDED_TITLE })).not.toBeInTheDocument();
  });

  it("추천도 제외도 없으면 제외 이유를 보라고 하지 않는다", () => {
    store({ ...recommendedNone, excluded: [] });
    renderD2();
    expect(
      screen.getByText("지금 조건으로는 응시할 수 있는 자격증이 없어요. 조건을 바꿔 다시 추천받아 보세요."),
    ).toBeInTheDocument();
  });

  it("자격증 행은 D3로 이어지고, 제외 행은 이동하지 않는다", () => {
    store(recommendedThree);
    renderD2();
    expect(screen.getByRole("link", { name: /정보처리기사/ })).toHaveAttribute("href", "/certs/info-processing-engineer");
    const excluded = screen.getByRole("region", { name: "제외된 자격증" });
    expect(within(excluded).queryByRole("link")).toBeNull();
  });

  it("D2P: 2개면 2개만 보인다", () => {
    store(recommendedOne);
    const { container } = renderD2();
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D2P");
    expect(screen.getByText("응시 가능 2개")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /웹디자인개발기능사|SQLD/ })).toHaveLength(2);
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
    ["2개", recommendedOne],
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
    expect(screen.getByText("응시 가능 3개")).toBeInTheDocument();
    expect(screen.queryByText("네 번째")).not.toBeInTheDocument();

    act(() => store(withUnknownCert));
    expect(screen.queryByText(/목록 밖 항목/)).not.toBeInTheDocument();
  });

  it("결과 없이 들어오면 빈 화면이 아니라 D1으로 가는 길이 보이고, 고지도 있다", () => {
    renderD2();
    expect(screen.getByRole("link", { name: "나에게 맞는 자격증 추천받기" })).toHaveAttribute("href", "/chat");
    expect(screen.getByText(DISCLAIMER)).toBeInTheDocument();
  });

  describe("제외 행의 응시 가능 시점 (US-06, excluded-eligibility-timing)", () => {
    it.each(demoScenarios.map((sc) => [sc.screen, sc] as const))(
      "%s: 모든 제외 행에 이유와 시점(또는 확인 중)이 있고, 응시 가능 행에는 시점이 없다",
      (_screen, sc) => {
        store(sc.response, sc.input);
        renderD2();
        const excluded = screen.getByRole("region", { name: "제외된 자격증" });
        const rows = within(excluded).getAllByRole("listitem");
        expect(rows).toHaveLength(sc.response.excluded.length);
        for (const row of rows) expect(row).toHaveTextContent(/응시 가능 시점: .+/);
        expect(document.querySelectorAll("[data-slot=available-when]")).toHaveLength(rows.length);
        expect(screen.getAllByTestId("disclaimer")).toHaveLength(1);
      },
    );

    it("대학교 재학 → 정보처리기사 제외 행에 \"4년제 대학 마지막 학년부터\"", () => {
      store(recommendedNone, { major: "컴퓨터공학", target_job: "데이터 분석가", education_level: "대학교 재학" });
      renderD2();
      const row = screen.getByText("제외: 정보처리기사").closest("li")!;
      expect(row).toHaveTextContent("응시 가능 시점: 4년제 대학 마지막 학년부터");
    });

    it("승인 전 규칙은 확인 중 (고등학교 졸업 · 정보보안기사)", () => {
      const excluded = ["info-security-engineer", "info-processing-engineer"].map((cert_id) => ({ cert_id, reason: "x" }));
      store({ ...recommendedOne, excluded }, { major: "경영", target_job: "사무", education_level: "고등학교 졸업" });
      const rule = eligibilityRules.find((r) => r.certId === "info-security-engineer" && r.educationLevel === "고등학교 졸업")!;
      rule.approved = false;
      try {
        renderD2();
      } finally {
        rule.approved = true;
      }
      expect(screen.getByText("제외: 정보보안기사").closest("li")).toHaveTextContent("응시 가능 시점: 확인 중");
      expect(screen.getByText("제외: 정보처리기사").closest("li")).toHaveTextContent(
        "응시 가능 시점: 같은 분야 실무 경력 4년 이상이 되면",
      );
    });

    it("목록 밖 ID는 제외 목록에서도 빠지고 제외 행은 이동하지 않는다", () => {
      store({ ...recommendedNone, excluded: [...recommendedNone.excluded, { cert_id: "toeic", reason: "x" }] });
      renderD2();
      const excluded = screen.getByRole("region", { name: "제외된 자격증" });
      expect(within(excluded).getAllByRole("listitem")).toHaveLength(recommendedNone.excluded.length);
      expect(within(excluded).queryByRole("link")).toBeNull();
    });
  });
});

describe("D2 AI 결과 장면 보강 (2026-12-18, 13일차 기준)", () => {
  it("조건 3줄 요약이 보인다. 없는 조건은 '입력 안 함'", () => {
    store(recommendedThree);
    renderD2();
    const summary = screen.getByRole("region", { name: "추천에 쓴 내 조건" });
    expect(within(summary).getByText("컴퓨터공학")).toBeInTheDocument();
    expect(within(summary).getByText("데이터 분석가")).toBeInTheDocument();
    expect(within(summary).getByText(NOT_ENTERED)).toBeInTheDocument();
  });

  it("[결과 복사]: 추천·제외·고지를 복사하고 2초 토스트를 띄운다", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    store(recommendedThree);
    renderD2();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "결과 복사" }));
    });
    const copied = writeText.mock.calls[0][0] as string;
    expect(copied).toContain("1. 빅데이터분석기사");
    expect(copied).toContain("제외: 정보관리기술사");
    expect(copied).toContain(DISCLAIMER);
    expect(screen.getByRole("status")).toHaveTextContent(COPY_DONE);
    await act(() => vi.advanceTimersByTimeAsync(TOAST_MS));
    expect(screen.queryByText(COPY_DONE)).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it("복사가 막히면 실패 토스트", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
      configurable: true,
    });
    store(recommendedOne);
    renderD2();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "결과 복사" }));
    });
    expect(screen.getByRole("status")).toHaveTextContent(COPY_FAILED);
  });
});

describe("추천에서 상세로 넘어간 비율 (study-plan-button)", () => {
  const events = () => (window.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>));
  beforeEach(() => {
    window.dataLayer = [];
  });

  it("카드에 '자세히 보기'가 있고, 누르면 이름만 있는 이벤트를 보낸다 (P-08)", () => {
    store(recommendedThree, { major: "시각디자인", target_job: "AI PM" });
    renderD2();
    const card = screen.getByRole("link", { name: /정보처리기사.*자세히 보기/ });
    card.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(card);
    expect(events()).toEqual([
      ["event", "view_recommendations"],
      ["event", "click_recommendation"],
    ]);
  });

  it("버튼 모양의 '자세히 보기'를 눌러도 이벤트는 한 번만 보낸다 (detail-button)", () => {
    store(recommendedThree);
    renderD2();
    const card = screen.getByRole("link", { name: /정보처리기사.*자세히 보기/ });
    card.addEventListener("click", (e) => e.preventDefault());
    expect(card.querySelector("a, button")).toBeNull();
    fireEvent.click(card.querySelector('[data-slot="detail-cta"]')!);
    expect(events().filter(([, name]) => name === "click_recommendation")).toHaveLength(1);
  });

  it("추천이 0개면 보내지 않는다", () => {
    store(recommendedNone);
    renderD2();
    expect(events()).toEqual([]);
  });
});

describe("다른 추천 더 보기 (more-recommendations)", () => {
  const conditions: Conditions = { major: "산업공학", target_job: "AI PM", education_level: "대학교 졸업(예정)" };
  const storeAll = () => store(recommendByRules({ user_message: "", ...conditions }), conditions);
  const cards = () => screen.getAllByRole("link", { name: /자세히 보기/ });

  it("처음에는 3개만 보이고, 누를 때마다 이어지는 자격증이 더 보이고, 끝나면 알려 준다", () => {
    storeAll();
    renderD2();
    expect(cards()).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: MORE_LABEL }));
    expect(cards()).toHaveLength(3 + MORE_STEP);
    expect(new Set(cards().map((c) => c.getAttribute("href"))).size).toBe(3 + MORE_STEP);
    for (let i = 0; i < 10 && screen.queryByRole("button", { name: MORE_LABEL }); i++) fireEvent.click(screen.getByRole("button", { name: MORE_LABEL }));
    expect(screen.getByText(MORE_DONE, { exact: false })).toBeInTheDocument();
    expect(screen.getByText(DISCLAIMER)).toBeInTheDocument();
  });

  it("상세에 다녀와도 펼친 추천이 남고, 새로 추천받으면 다시 3개다", () => {
    storeAll();
    const { unmount } = renderD2();
    fireEvent.click(screen.getByRole("button", { name: MORE_LABEL }));
    unmount();
    const again = renderD2();
    expect(cards()).toHaveLength(3 + MORE_STEP);
    again.unmount();
    storeAll();
    renderD2();
    expect(cards()).toHaveLength(3);
  });

  it("토익·토플은 자격증 추천과 개수에 섞지 않고 따로 설명한다", () => {
    storeAll();
    renderD2();
    const box = screen.getByRole("region", { name: ENGLISH_TITLE });
    expect(box).toHaveTextContent("합격·불합격이 없고");
    expect(box).not.toHaveTextContent(/국가공인|가산점|유리/);
    expect(cards()).toHaveLength(3);
  });

  it("추천이 없는 결과에는 버튼이 없다", () => {
    store(recommendedNone);
    renderD2();
    expect(screen.queryByRole("button", { name: MORE_LABEL })).toBeNull();
  });
});
