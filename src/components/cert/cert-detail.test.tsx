import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCert } from "@/mocks/certs";
import { BASICS_NOTE, BASICS_TITLE } from "@/mocks/cert-basics";
import { getPostings } from "@/mocks/postings";
import { recommendByRules } from "@/mocks/recommend-rules";
import type { CertId } from "@/mocks/types";
import { saveResult } from "@/lib/session-store";
import { BackLinkView } from "./back-link";
import { CertDetail, CertNotFound, POSTINGS_CLOSED, POSTINGS_NONE, POSTINGS_OTHER_JOB } from "./cert-detail";
import { isStudyPlanLabel, STUDY_PLAN_LABEL, STUDY_PLAN_LABEL_NO_DATE } from "@/lib/study-plan";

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
    expect(screen.getByText("프로그램을 설계하고 만드는 기본기가 있다는 걸 보여 줘요.")).toBeInTheDocument();
    const card = screen.getByRole("region", { name: "정보처리기사 요약" });
    expect(screen.getByRole("heading", { level: 1, name: "정보처리기사" })).toBeInTheDocument();
    expect(screen.getByTestId("cert-type")).toHaveTextContent("국가기술자격");
    expect(screen.getByText("기사")).toBeInTheDocument();
    for (const label of ["시행", "응시자격", "시험", "합격", "직무"]) {
      expect(within(card).getByText(label)).toBeInTheDocument();
    }
    expect(within(card).getByText("한국산업인력공단")).toBeInTheDocument();
    expect(within(card).getByText(/기준일 2026\.12\.30/)).toBeInTheDocument();
    // 일정·응시료·공부법은 공부 계획 화면에 있다 (plan-page)
    expect(screen.queryByText(/19,400원|기출 위주로/)).toBeNull();
  });

  it("공고는 최대 3개, 직무·회사·경력·마감·자격증 활용·확인일과 함께 보인다", () => {
    renderD3("computer-specialist-level-1");
    const list = screen.getByRole("region", { name: "이 자격증을 우대하는 공고" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    expect(
      within(list).getByText("사무행정 (육아휴직 대체 계약직) · 울산항만공사 · 신입 · 마감 2027.01.06 12:00"),
    ).toBeInTheDocument();
    expect(within(list).getByText(/30점 중 8점/)).toBeInTheDocument();
    expect(within(list).getByText(/확인일 2026\.12\.28 · 출처 잡알리오/)).toBeInTheDocument();
  });

  it("마감이 지난 공고는 사라지고, 모두 지나면 빈 안내가 보인다", () => {
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-06T10:01:00+09:00"));
    renderD3("info-processing-engineer");
    expect(screen.getByText(/부산대학교병원/)).toBeInTheDocument();
    expect(screen.queryByText(/한국남동발전/)).not.toBeInTheDocument();
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-08T00:00:00+09:00"));
    renderD3("adsp");
    expect(screen.getByText(POSTINGS_CLOSED)).toBeInTheDocument();
  });

  it("시작 전에 알면 좋은 것은 정리한 자격증에만, 필수가 아니라는 말과 함께 보인다", () => {
    const { unmount } = renderD3("adsp");
    expect(screen.getByRole("heading", { name: BASICS_TITLE })).toBeInTheDocument();
    expect(screen.getByText("평균, 확률 같은 기초 통계")).toBeInTheDocument();
    expect(screen.getByText(BASICS_NOTE)).toBeInTheDocument();
    unmount();
    renderD3("tesat");
    expect(screen.queryByText(BASICS_TITLE)).toBeNull();
  });

  it("추천받은 직무와 이어지지 않는 공고는 숨기고, 이어지는 직무면 보여 준다 (more-recommendations)", () => {
    const store = (target_job: string) => {
      const conditions = { major: "비전공", target_job, education_level: "고등학교 졸업" } as const;
      saveResult({ conditions, response: recommendByRules({ user_message: "", ...conditions }) });
    };
    store("AI PM");
    const { unmount } = renderD3("social-survey-analyst-level-2");
    expect(screen.getByText(POSTINGS_OTHER_JOB)).toBeInTheDocument();
    expect(screen.queryByText(/게임물/)).toBeNull();
    unmount();
    store("시장 조사");
    renderD3("social-survey-analyst-level-2");
    expect(screen.getByText(/게임물 모니터링/)).toBeInTheDocument();
    sessionStorage.clear();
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
    expect(screen.getByText("프로그램을 설계하고 만드는 기본기가 있다는 걸 보여 줘요.")).toBeInTheDocument();

    fireEvent.click(first);
    fireEvent.click(await screen.findByRole("button", { name: "이동하기" }));
    expect(open).toHaveBeenCalledWith("https://job.alio.go.kr/recruitview.do?idx=308334", "_blank", "noopener,noreferrer");
  });

  it("D3P: 공고가 1개여도 근거 부족 표시 없이 그대로 보여 준다 (postings-wording)", () => {
    const { container } = renderD3("adsp");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D3P");
    expect(screen.getAllByRole("button", { name: /공고 원문 보기/ })).toHaveLength(1);
    expect(screen.queryByText(/근거 부족/)).toBeNull();
  });

  it("D3N: 공고 0개면 요약 카드·버튼·안내가 보이고 빈 목록이 없다", () => {
    const { container } = renderD3("info-management-pe");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D3N");
    expect(screen.getByRole("region", { name: "정보관리기술사 요약" })).toBeInTheDocument();
    expect(screen.getByText(POSTINGS_NONE)).toBeInTheDocument();
    expect(screen.queryByText(/근거 부족/)).toBeNull();
    expect(container.querySelector("ul")).toBeNull();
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

  it("D0의 이름으로 묻기로 들어오면(?from=home) D0로", () => {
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

  it("어느 자격증인지 적혀 있고, 누르면 공부 계획 화면으로 가며 이름만 있는 이벤트를 보낸다", () => {
    renderD3("bigdata-analysis-engineer");
    expect(screen.getByRole("heading", { name: "빅데이터분석기사 시험일까지 무엇을 할까요?" })).toBeInTheDocument();
    const link = screen.getByRole("link", { name: STUDY_PLAN_LABEL });
    expect(link).toHaveAttribute("href", "/certs/bigdata-analysis-engineer/plan");
    fireEvent.click(link);
    expect(events()).toEqual([
      ["event", "view_cert_detail"],
      ["event", "click_study_plan"],
    ]);
  });

  it.each([
    ["bigdata-analysis-engineer", "다음 필기 시험 2027.04.10", STUDY_PLAN_LABEL],
    ["gtq", "다음 시험 2027.02.27", STUDY_PLAN_LABEL],
    ["sqld", "다음 시험일은 아직 확인 중이에요.", STUDY_PLAN_LABEL_NO_DATE],
    ["computer-specialist-level-1", "상시 접수예요. 시험일은 접수할 때 골라요.", STUDY_PLAN_LABEL_NO_DATE],
    ["business-info-visualization", "상시 접수예요. 시험일은 시행처가 정해요.", STUDY_PLAN_LABEL_NO_DATE],
    ["visual-design-engineer", "다음 필기 시험 2027.05.07~2027.05.26", "시험 일정 보기"],
    ["network-administrator-level-2", "다음 시험일은 아직 확인 중이에요.", "응시료와 공식 사이트 보기"],
    ["computer-specialist-level-2", "상시 접수예요. 시험일은 접수할 때 골라요.", "접수 방법과 응시료 보기"],
  ] as const)("%s: 시험일과 버튼 문구가 실제로 있는 내용과 맞는다", (id, note, label) => {
    renderD3(id);
    const card = within(screen.getByRole("region", { name: /시험일까지 무엇을|시험을 준비해/ }));
    expect(card.getByText(note)).toBeInTheDocument();
    const link = card.getByRole("link");
    expect(link).toHaveAccessibleName(label);
    // 공부 계획 문구와 다른 문구의 클릭을 다른 이벤트로 센다. 자격증 이름은 보내지 않는다
    fireEvent.click(link);
    expect(events().at(-1)).toEqual(["event", isStudyPlanLabel(label) ? "click_study_plan" : "click_exam_info"]);
  });

  it("보여 줄 일정도 공부법도 없으면 버튼을 두지 않는다", () => {
    renderD3("info-management-pe");
    expect(screen.queryByRole("link", { name: /받기|보기$/ })).toHaveAccessibleName("다른 자격증 보기");
  });

  it("접수가 끝난 회차면 시험일까지라고 하지 않는다", () => {
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-09T00:00:00+09:00"));
    renderD3("linux-master-level-2");
    expect(screen.getByText("이번 회차 접수는 끝났어요. 다음 회차는 확인 중이에요.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: STUDY_PLAN_LABEL_NO_DATE })).toBeInTheDocument();
  });
});
