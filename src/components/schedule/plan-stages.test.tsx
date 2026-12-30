import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getCert } from "@/mocks/certs";
import { getSchedule } from "@/mocks/schedules";
import type { CertId, Schedule } from "@/mocks/types";
import { MATERIALS_LABEL, MATERIALS_PREPARING } from "./materials-card";
import { PlanStages } from "./plan-stages";
import { StudyPlan } from "./study-plan";

const NOW = new Date("2026-12-29T12:00:00+09:00");

function renderSections(id: CertId, override: (s: Schedule) => Schedule = (s) => s) {
  const base = getSchedule(id);
  const schedule = base && override(base);
  return render(<PlanStages cert={getCert(id)!} schedule={schedule} now={NOW} />);
}
const region = (name: string) => screen.getByRole("region", { name });
const stage = (name: string) => within(region("접수부터 시험까지")).getByRole("listitem", { name });

afterEach(() => vi.restoreAllMocks());

describe("접수부터 시험까지 (US-04)", () => {
  it("필기·실기마다 접수 기간, 시험일, 응시료가 출처·기준일과 함께 보인다", () => {
    renderSections("info-processing-engineer");
    expect(stage("필기")).toHaveTextContent("접수2027.01.18~2027.01.21D-20시험2027.02.12~2027.03.02D-45응시료19,400원");
    expect(stage("실기")).toHaveTextContent("접수2027.03.22~2027.03.25D-83시험2027.04.17~2027.05.04D-109응시료22,600원");
    expect(region("접수부터 시험까지")).toHaveTextContent("한국산업인력공단 공고 제2026-195호 (기준일 2026.12.22)");
    expect(region("접수부터 시험까지")).toHaveTextContent("Q-Net 종목 안내 (기준일 2026.12.28)");
    expect(screen.queryByText("확인 중")).toBeNull();
  });

  it("[원서접수 사이트 ↗] → 외부 이동 안내 → 이동하기면 새 창, 닫기면 그대로 남는다", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    renderSections("info-processing-engineer");
    const link = screen.getByRole("button", { name: /원서접수 사이트 열기/ });
    fireEvent.click(link);
    fireEvent.click(await screen.findByRole("button", { name: "닫기" }));
    expect(open).not.toHaveBeenCalled();
    fireEvent.click(link);
    fireEvent.click(await screen.findByRole("button", { name: "이동하기" }));
    expect(open).toHaveBeenCalledWith("https://www.q-net.or.kr/", "_blank", "noopener,noreferrer");
  });

  it("상시시험은 날짜 대신 상시 접수를 안내한다", () => {
    renderSections("computer-specialist-level-1");
    expect(screen.getByText(/상시 접수\./)).toBeInTheDocument();
    expect(screen.getByText(/정해진 시험일이 없어요/)).toBeInTheDocument();
    expect(stage("필기")).toHaveTextContent("필기응시료20,500원");
    expect(screen.queryByText(/^D-/)).toBeNull();
  });

  it("상시검정이지만 시험일이 따로 있으면 날짜를 아무 때나 고른다고 하지 않는다", () => {
    renderSections("business-info-visualization");
    expect(screen.getByText(/시험일 4일 전까지/)).toBeInTheDocument();
    expect(screen.getByText(/상공회의소가 정한 날짜/)).toBeInTheDocument();
    expect(screen.queryByText(/정해진 시험일이 없어요/)).toBeNull();
  });

  it("1차·2차 시험은 그 이름으로 보인다", () => {
    renderSections("linux-master-level-2");
    expect(stage("1차")).toHaveTextContent("2026.12.28~2027.01.08접수 중");
    expect(stage("2차")).toHaveTextContent("2027.03.13");
    expect(screen.queryByText(/필기|실기/)).toBeNull();
  });

  it("간단 정보만 있는 자격증은 한 회차와 공식 사이트를 보여 준다", () => {
    renderSections("gtq");
    expect(region("접수부터 시험까지")).toHaveTextContent("2027년 2회");
    expect(screen.getByRole("button", { name: "GTQ(포토샵) 공식 사이트 열기" })).toBeInTheDocument();
    expect(region("접수부터 시험까지")).toHaveTextContent("공부법은 아직 확인 중이에요.");
  });
});

describe("출처·승인 상태 (P-05)", () => {
  it("전부 승인 전이면 값도 출처도 없이 확인 중", () => {
    const { container } = renderSections("info-management-pe");
    expect(container.querySelectorAll('[data-field-status="shown"]')).toHaveLength(0);
    expect(container.querySelector('[data-slot="sources"]')).toBeNull();
    expect(screen.queryByText(/67,800원|2027\.02\.08|답안 구조/)).toBeNull();
    expect(screen.queryByRole("button", { name: /사이트 열기/ })).toBeNull();
  });

  it("실기가 없는 시험은 실기 칸이 없고, 대조 전 일정은 숨기고 승인된 값만 보인다", () => {
    renderSections("sqld");
    expect(screen.queryByText(/실기/)).toBeNull();
    expect(screen.queryByText(/2027\.03\.13/)).toBeNull();
    expect(region("접수부터 시험까지")).toHaveTextContent("지난 일정 참고 · 2026년 제60회");
    expect(stage("시험")).toHaveTextContent("50,000원");
  });

  it("공지 전에는 지난 회차를 참고로만 보여 주고 남은 날을 세지 않는다 (past-schedule)", () => {
    const { unmount } = renderSections("adsp");
    const all = region("접수부터 시험까지");
    expect(all).toHaveTextContent("지난 일정 참고 · 2026년 제48회접수 2026.01.05~2026.01.09시험 2026.02.07");
    expect(all).toHaveTextContent("데이터자격검정 2026년 시험 일정 (기준일 2026.12.30)");
    expect(all).not.toHaveTextContent(/D-\d|2027\.\d\d\.\d\d/);
    unmount();
    renderSections("sqld");
    expect(region("접수부터 시험까지")).toHaveTextContent("접수 2026.02.02~2026.02.06");
    expect(region("접수부터 시험까지")).not.toHaveTextContent(/시험 2026/);
  });

  it("다음 일정이 확인되면 지난 회차는 사라진다", () => {
    renderSections("adsp", (s) => ({ ...s, writtenExamDate: { ...s.writtenExamDate!, approved: true } }));
    expect(screen.queryByText(/지난 일정 참고/)).toBeNull();
    expect(stage("시험")).toHaveTextContent("2027.02.27");
  });

  it("출처나 기준일이 비면 승인됐어도 값을 숨긴다", () => {
    renderSections("info-processing-engineer", (s) => ({
      ...s,
      writtenApply: undefined,
      writtenFee: { ...s.writtenFee, source: "" },
      writtenExamDate: { ...s.writtenExamDate!, baseDate: "" },
    }));
    expect(screen.queryByText(/19,400원/)).toBeNull();
    expect(screen.queryByText(/2027\.02\.12/)).toBeNull();
    expect(within(stage("필기")).getAllByText("확인 중")).toHaveLength(3);
  });
});

describe("공부법", () => {
  it.each<CertId>([
    "sqld",
    "adsp",
    "bigdata-analysis-engineer",
    "business-info-visualization",
    "social-survey-analyst-level-2",
    "service-experience-design-engineer",
    "linux-master-level-2",
  ])("승인된 공부법은 누르지 않아도 합격 보장이 아니라는 안내와 함께 보인다: %s", (id) => {
    renderSections(id);
    const study = within(region("접수부터 시험까지"));
    expect(study.getByText(getSchedule(id)!.writtenStudy.value.desc)).toBeInTheDocument();
    expect(study.getByText(/공부법은 시험 과목을 바탕으로 정리했어요\. 합격을 보장하지 않아요\./)).toBeInTheDocument();
    if (!["sqld", "adsp"].includes(id)) expect(study.queryByText(/확인 중/)).toBeNull();
  });

  it("검수 전 공부법은 내용 없이 확인 중", () => {
    renderSections("visual-design-engineer");
    expect(region("접수부터 시험까지")).toHaveTextContent("확인 중");
    expect(screen.queryByText(/기획부터 관리까지|합격을 보장하지 않아요/)).toBeNull();
    expect(stage("실기")).toHaveTextContent("29,900원");
  });
});

describe("공부 계획 화면 (plan-page)", () => {
  function renderPlan(id: CertId, iso = "2026-12-29T12:00:00+09:00") {
    vi.spyOn(Date, "now").mockReturnValue(Date.parse(iso));
    window.dataLayer = [];
    return render(<StudyPlan cert={getCert(id)!} />);
  }

  it("시험일까지 남은 날, 단계, 교재로 가는 버튼이 있고 [←]는 상세로 간다", () => {
    const { container } = renderPlan("bigdata-analysis-engineer");
    expect(screen.getByRole("heading", { level: 1, name: "시험일까지 공부 계획" })).toBeInTheDocument();
    expect(screen.getByTestId("d-day")).toHaveTextContent("D-102");
    expect(screen.getByRole("link", { name: "뒤로" })).toHaveAttribute("href", "/certs/bigdata-analysis-engineer");
    const materials = screen.getByRole("link", { name: MATERIALS_LABEL });
    expect(materials).toHaveAttribute("href", "/certs/bigdata-analysis-engineer/materials");
    fireEvent.click(materials);
    expect(window.dataLayer!.map((e) => (e as IArguments)[1])).toEqual(["click_materials"]);
    // 주차별 할 일은 없으므로 있는 것처럼 쓰지 않는다
    expect(container.textContent).not.toMatch(/주차|오늘 할 일|매주/);
  });

  it("시험이 기간이면 첫날 기준이라고 알린다", () => {
    renderPlan("info-processing-engineer");
    expect(screen.getByTestId("d-day")).toHaveTextContent("D-45");
    expect(screen.getByText(/시험 기간의 첫날 기준이에요/)).toBeInTheDocument();
  });

  it.each([
    ["sqld", "2027년 일정은 아직 공지 전이에요."],
    ["computer-specialist-level-1", "상시 접수예요. 시험일은 접수할 때 골라요."],
  ] as const)("%s: 시험일이 없으면 남은 날 없이 이유를 알린다", (id, text) => {
    renderPlan(id);
    expect(screen.queryByTestId("d-day")).toBeNull();
    expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "공부 계획" })).toBeInTheDocument();
  });

  it("교재가 없으면 버튼 없이 고르는 중이라고 알린다", () => {
    renderPlan("linux-master-level-2");
    expect(screen.queryByRole("link", { name: MATERIALS_LABEL })).toBeNull();
    expect(screen.getByText(MATERIALS_PREPARING)).toBeInTheDocument();
  });
});
