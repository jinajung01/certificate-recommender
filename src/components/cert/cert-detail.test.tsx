import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCert } from "@/mocks/certs";
import { getPostings } from "@/mocks/postings";
import type { CertId } from "@/mocks/types";
import { BackLinkView } from "./back-link";
import { CertDetail, CertNotFound } from "./cert-detail";
import { MATERIALS_LABEL, MATERIALS_PREPARING } from "./materials-card";
import { STUDY_PLAN_LABEL, STUDY_PLAN_PREPARING } from "./study-plan-card";

const searchParams = vi.hoisted(() => ({ value: new URLSearchParams() }));
vi.mock("next/navigation", () => ({ useSearchParams: () => searchParams.value }));

import { BackLink } from "./back-link";

function renderD3(id: CertId) {
  const cert = getCert(id)!;
  return render(<CertDetail cert={cert} postings={getPostings(id)} back={<BackLinkView href="/recommendations" />} />);
}

// 공고는 마감되면 사라지므로 확인일로 시각을 고정한다
beforeEach(() => {
  vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-12-28T12:00:00+09:00"));
});
afterEach(() => vi.restoreAllMocks());

describe("D3 자격증 상세", () => {
  it("Day 10 문구로 안내·요약 카드 여섯 항목·버튼을 보여 준다 (3초 이내: 서버에서 Mock으로 바로 그린다)", () => {
    const start = performance.now();
    renderD3("info-processing-engineer");
    expect(performance.now() - start).toBeLessThan(3000);
    expect(screen.getByText("정보처리기사 요약과 이 자격증이 도움이 되는 채용 공고를 정리했어요.")).toBeInTheDocument();
    const card = screen.getByRole("region", { name: "정보처리기사 요약" });
    expect(screen.getByRole("heading", { level: 1, name: "정보처리기사" })).toBeInTheDocument();
    expect(screen.getByText("국가기술자격 · 기사")).toBeInTheDocument();
    for (const label of ["시행", "응시자격", "시험", "합격", "직무"]) {
      expect(within(card).getByText(label)).toBeInTheDocument();
    }
    expect(within(card).getByText("한국산업인력공단")).toBeInTheDocument();
    expect(within(card).getByText(/기준일 2026\.12\.22/)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "시험 일정과 비용" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "공부 시작하기" })).toBeInTheDocument();
  });

  it("공고는 최대 3개, 직무·회사·경력·마감·자격증 활용·확인일과 함께 보이고 근거 부족은 없다", () => {
    renderD3("computer-specialist-level-1");
    const list = screen.getByRole("region", { name: "이 자격증을 우대하는 공고" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    expect(
      within(list).getByText("사무행정 (육아휴직 대체 계약직) · 울산항만공사 · 신입 · 마감 2027.01.06 12:00"),
    ).toBeInTheDocument();
    expect(within(list).getByText(/30점 중 8점/)).toBeInTheDocument();
    expect(within(list).getByText(/확인일 2026\.12\.28 · 출처 잡알리오/)).toBeInTheDocument();
    expect(screen.queryByTestId("evidence-low")).not.toBeInTheDocument();
  });

  it("마감이 지난 공고는 사라지고, 모두 지나면 빈 안내가 보인다", () => {
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-06T10:01:00+09:00"));
    renderD3("info-processing-engineer");
    expect(screen.getByText(/부산대학교병원/)).toBeInTheDocument();
    expect(screen.queryByText(/한국남동발전/)).not.toBeInTheDocument();
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-08T00:00:00+09:00"));
    renderD3("adsp");
    expect(screen.getByText(/아직 찾지 못했어요/)).toBeInTheDocument();
  });

  it("[공고 ↗] → 외부 이동 안내 → 이동하기면 새 창, 닫기면 D3에 남는다", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    renderD3("info-processing-engineer");
    const [first] = screen.getAllByRole("button", { name: /공고 원문 보기/ });

    fireEvent.click(first);
    expect(await screen.findByText("외부 사이트로 이동해요")).toBeInTheDocument();
    expect(screen.getByText("실제 서비스에서는 새 창으로 열려요.")).toBeInTheDocument();
    expect(open).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "닫기" }));
    expect(open).not.toHaveBeenCalled();
    expect(screen.getByText("정보처리기사 요약과 이 자격증이 도움이 되는 채용 공고를 정리했어요.")).toBeInTheDocument();

    fireEvent.click(first);
    fireEvent.click(await screen.findByRole("button", { name: "이동하기" }));
    expect(open).toHaveBeenCalledWith("https://job.alio.go.kr/recruitview.do?idx=308334", "_blank", "noopener,noreferrer");
  });

  it("D3P: 공고 1개면 1개와 근거 부족 (P-06)", () => {
    const { container } = renderD3("adsp");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D3P");
    expect(screen.getAllByRole("button", { name: /공고 원문 보기/ })).toHaveLength(1);
    expect(screen.getByTestId("evidence-low")).toHaveTextContent("근거 부족");
  });

  it("D3N: 공고 0개면 요약 카드·버튼·근거 부족이 보이고 빈 목록이 없다", () => {
    const { container } = renderD3("info-management-pe");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D3N");
    expect(screen.getByRole("region", { name: "정보관리기술사 요약" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "시험 일정과 비용" })).toBeInTheDocument();
    expect(screen.getByTestId("evidence-low")).toBeInTheDocument();
    expect(container.querySelector("ul")).toBeNull();
  });

  it("간단 정보만 있는 자격증은 공식 사이트로 안내한다", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    renderD3("gtq");
    expect(screen.getByText("1급 42,000원, 2급 32,000원 (결제대행수수료 1,000원 별도)")).toBeInTheDocument();
    expect(screen.getByText("2027.01.27~2027.02.03")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "GTQ(포토샵) 공식 사이트 열기" }));
    fireEvent.click(await screen.findByRole("button", { name: "이동하기" }));
    expect(open).toHaveBeenCalledWith("https://license.kpc.or.kr/", "_blank", "noopener,noreferrer");
  });

  it("교재·강의: 항목이 있으면 D5로 가는 버튼, 없으면 버튼 없이 고르는 중이라고 알린다", () => {
    window.dataLayer = [];
    const { unmount } = renderD3("info-processing-engineer");
    const link = screen.getByRole("link", { name: MATERIALS_LABEL });
    expect(link).toHaveAttribute("href", "/certs/info-processing-engineer/materials");
    fireEvent.click(link);
    expect(window.dataLayer.map((e) => (e as IArguments)[1])).toContain("click_materials");
    unmount();
    renderD3("info-management-pe");
    expect(screen.queryByRole("link", { name: MATERIALS_LABEL })).toBeNull();
    expect(screen.getByText(MATERIALS_PREPARING)).toBeInTheDocument();
  });

  it("[다른 자격증 보기]는 D2로, 하단 버튼 영역은 [←]와 떨어져 있다", () => {
    const { container } = renderD3("info-processing-engineer");
    expect(screen.getByRole("link", { name: "다른 자격증 보기" })).toHaveAttribute("href", "/recommendations");
    const bottom = container.querySelector('[data-slot="d3-bottom-actions"]')!;
    expect(within(bottom as HTMLElement).queryByRole("link", { name: "뒤로" })).toBeNull();
  });
});

describe("[←] 뒤로", () => {
  it("D2에서 들어오면 D2로", () => {
    searchParams.value = new URLSearchParams();
    render(<BackLink />);
    expect(screen.getByRole("link", { name: "뒤로" })).toHaveAttribute("href", "/recommendations");
  });

  it("D0 [정한 자격증 정보 보기]로 들어오면(?from=home) D0로", () => {
    searchParams.value = new URLSearchParams("from=home");
    render(<BackLink />);
    expect(screen.getByRole("link", { name: "뒤로" })).toHaveAttribute("href", "/");
  });
});

describe("목록에 없는 자격증 (D3 Error)", () => {
  it("멈추지 않고 D2·D0로 가는 길을 보여 준다", () => {
    render(<CertNotFound back={<BackLinkView href="/recommendations" />} />);
    expect(screen.getByRole("link", { name: "내 추천으로 가기" })).toHaveAttribute("href", "/recommendations");
    expect(screen.getByRole("link", { name: "홈으로 가기" })).toHaveAttribute("href", "/");
  });
});

describe("공부 계획 카드 (study-plan-button)", () => {
  const events = () => (window.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>));
  beforeEach(() => {
    window.dataLayer = [];
  });

  it("어느 자격증인지 적혀 있고, 누르면 준비 중이라고 알리며 이름만 있는 이벤트를 보낸다", () => {
    renderD3("bigdata-analysis-engineer");
    expect(screen.getByRole("heading", { name: "빅데이터분석기사 시험일까지 무엇을 할까요?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: STUDY_PLAN_LABEL }));
    expect(screen.getByRole("dialog", { name: STUDY_PLAN_PREPARING })).toBeInTheDocument();
    expect(events()).toEqual([
      ["event", "view_cert_detail"],
      ["event", "click_study_plan"],
    ]);
  });

  it.each([
    ["bigdata-analysis-engineer", "다음 필기 시험 2027.04.10"],
    ["sqld", "다음 시험일은 아직 확인 중이에요."],
    ["computer-specialist-level-1", "시험일은 접수할 때 골라요."],
    ["business-info-visualization", "시험일은 시행처가 정해요."],
  ] as const)("%s: 시험일을 아는 만큼만 알린다", (id, note) => {
    renderD3(id);
    expect(within(screen.getByRole("region", { name: /시험일까지 무엇을/ })).getByText(note)).toBeInTheDocument();
  });
});
